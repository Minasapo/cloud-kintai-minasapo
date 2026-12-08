import * as cdk from "aws-cdk-lib";
import * as backup from "aws-cdk-lib/aws-backup";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as kms from "aws-cdk-lib/aws-kms";
import * as iam from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";
import {
    getAmplifyMigrationEnvironment,
    getDeploymentProfile,
} from "../../../scripts/amplify-migration-environment.mjs";
import { getMigratedGen1Resources } from "../../migrationResources";
const branchName = process.env.AWS_BRANCH ?? "sandbox";
// Fresh Gen 2 deployments tag their own data stack with the branch name in backend.ts.
const backupTargetEnvironment = getAmplifyMigrationEnvironment(branchName).gen1Environment ?? branchName;
const backupProfile = getDeploymentProfile(branchName).backup ?? {};
export class CustomResource1b080f88 extends Construct {
    private readonly backupVault: backup.BackupVault;

    constructor(scope: Construct, id: string) {
        super(scope, id);
        const migrationResources = getMigratedGen1Resources(branchName);
        const root = new iam.AccountRootPrincipal();
        const keyAdmin = migrationResources
            ? iam.User.fromUserName(this, `keyAdmin-${branchName}`, migrationResources.backup.keyAdminUserName)
            : undefined;
        // The BackupAdminRole can below assumed principals in your account for which you give the right to assume them
        // via STS assume role. You'll need to adjust the assumedBy principals to reference roles or users in your account
        // and this role can then administer restore points
        const backupAdmin = new iam.Role(this, "BackupAdminRole", {
            assumedBy: new iam.AccountPrincipal(cdk.Stack.of(this).account),
        });
        backupAdmin.addManagedPolicy(iam.ManagedPolicy.fromAwsManagedPolicyName("AWSBackupFullAccess"));
        const keyRole = migrationResources
            ? iam.Role.fromRoleName(this, "RunUser", migrationResources.backup.deploymentRoleName)
            : undefined;
        const keyPolicyStatements = [
            ...(keyAdmin
                ? [new iam.PolicyStatement({
                    actions: ["kms:*"],
                    principals: [keyAdmin, root],
                    resources: ["*"],
                })]
                : []),
            ...(keyRole
                ? [new iam.PolicyStatement({
                    actions: [
                        "kms:Create*",
                        "kms:Describe*",
                        "kms:Enable*",
                        "kms:List*",
                        "kms:Put*",
                        "kms:Update*",
                        "kms:Revoke*",
                        "kms:Disable*",
                        "kms:Get*",
                        "kms:Delete*",
                        "kms:ScheduleKeyDeletion",
                        "kms:CancelKeyDeletion",
                    ],
                    principals: [keyRole],
                    resources: ["*"],
                })]
                : []),
            new iam.PolicyStatement({
                actions: [
                    "kms:Encrypt",
                    "kms:Decrypt",
                    "kms:ReEncrypt*",
                    "kms:GenerateDataKey*",
                    "kms:DescribeKey",
                ],
                principals: [backupAdmin],
                resources: ["*"],
            }),
        ];
        const key = new kms.Key(this, `amplify-appsync-${branchName}-key`, {
            removalPolicy: cdk.RemovalPolicy.RETAIN,
            alias: backupProfile.keepGen1BackupActive ? undefined : `alias/amplify-appsync-${branchName}-key`,
            description: "KMS key for encrypting the objects in your AWS Backup Vault",
            enableKeyRotation: false,
            admins: [backupAdmin, ...(keyAdmin ? [keyAdmin] : []), root],
            policy: new iam.PolicyDocument({
                statements: keyPolicyStatements,
            }),
        });
        if (backupProfile.keepGen1BackupActive) {
            // The original alias remains managed by Gen 1 during parallel deployment and refactor.
            key.addAlias(`alias/amplify-appsync-${branchName}-gen2-${cdk.Names.uniqueResourceName(key, {
                maxLength: 190,
                separator: "-",
            })}`);
        }
        this.backupVault = new backup.BackupVault(this, "Vault", {
            // Use a CDK-generated name until refactor transfers the existing vault.
            encryptionKey: key,
            accessPolicy: new iam.PolicyDocument({
                statements: [
                    new iam.PolicyStatement({
                        effect: iam.Effect.DENY,
                        principals: [new iam.AnyPrincipal()],
                        actions: ["backup:DeleteRecoveryPoint"],
                        resources: ["*"],
                        conditions: {
                            StringNotLike: {
                                "aws:PrincipalArn": [backupAdmin.roleArn],
                            },
                        },
                    }),
                ],
            }),
        });
        const plan = new backup.BackupPlan(this, "amplify-appsync-dyanmodb-plan", {
            backupPlanName: backupProfile.keepGen1BackupActive
                ? `amplify-appsync-dyanmodb-plan-${branchName}-gen2`
                : `amplify-appsync-dyanmodb-plan-${branchName}`,
            backupPlanRules: [
                backup.BackupPlanRule.daily(),
                backup.BackupPlanRule.weekly(),
                backup.BackupPlanRule.monthly1Year(),
            ],
            backupVault: this.backupVault,
        });
        const useMigratedTableSelection = Boolean(backupProfile.enableMigratedDynamoDbBackup);
        if (backupProfile.keepGen1BackupActive && !useMigratedTableSelection) return;

        const resources = useMigratedTableSelection
            ? [...new Set(Object.values(migrationResources?.modelNameToTableNameMapping ?? {}))]
                .sort()
                .map((tableName, index) => backup.BackupResource.fromDynamoDbTable(
                    dynamodb.Table.fromTableName(this, `MigratedBackupTable${index}`, tableName)
                ))
            : [backup.BackupResource.fromTag("user:Stack", backupTargetEnvironment)];
        const selection = plan.addSelection(
            useMigratedTableSelection ? "MigratedDynamoDbTables" : "UserStackSelectionByTag",
            { resources }
        );
        if (!useMigratedTableSelection && backupProfile.selectionS3FullAccess) {
            const selectionRole = selection.grantPrincipal;
            if (!(selectionRole instanceof iam.Role)) {
                throw new Error("Expected a generated IAM role for the S3 backup selection");
            }
            selectionRole.addManagedPolicy(
                iam.ManagedPolicy.fromAwsManagedPolicyName("AmazonS3FullAccess")
            );
        }
    }

    public postRefactor() {
        const resources = getMigratedGen1Resources(branchName);
        if (!resources) {
            throw new Error(`Backup migration resources are not verified for branch ${branchName}`);
        }
        const vault = this.backupVault.node.defaultChild;
        if (!(vault instanceof backup.CfnBackupVault)) {
            throw new Error("Expected a CloudFormation backup vault");
        }
        vault.backupVaultName = resources.backup.vaultName;
    }
}
