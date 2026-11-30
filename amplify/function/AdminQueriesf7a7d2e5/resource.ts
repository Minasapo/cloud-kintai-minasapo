import { defineFunction } from '@aws-amplify/backend';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import type { Backend } from '../../backend';
import { getFunctionName } from '../functionNames';

const branchName = process.env.AWS_BRANCH ?? 'sandbox';
const functionName = getFunctionName('AdminQueriesf7a7d2e5', branchName);

export const AdminQueriesf7a7d2e5 = defineFunction({
  entry: './index.mjs',
  name: functionName,
  timeoutSeconds: 25,
  memoryMB: 128,
  environment: {
    GROUP: 'Admin',
    ENV: `${branchName}`,
  },
  runtime: 22,
});

export function applyEscapeHatches(backend: Backend) {
  backend.AdminQueriesf7a7d2e5.resources.cfnResources.cfnFunction.functionName = functionName;
  const lambda = backend.AdminQueriesf7a7d2e5.resources.lambda;
  const userPool = backend.auth.resources.userPool;
  backend.AdminQueriesf7a7d2e5.addEnvironment('USERPOOL', userPool.userPoolId);
  lambda.addToRolePolicy(new PolicyStatement({
    actions: [
      'cognito-idp:ListUsersInGroup',
      'cognito-idp:AdminUserGlobalSignOut',
      'cognito-idp:AdminEnableUser',
      'cognito-idp:AdminDisableUser',
      'cognito-idp:AdminRemoveUserFromGroup',
      'cognito-idp:AdminAddUserToGroup',
      'cognito-idp:AdminListGroupsForUser',
      'cognito-idp:AdminGetUser',
      'cognito-idp:AdminConfirmSignUp',
      'cognito-idp:ListUsers',
      'cognito-idp:ListGroups',
      'cognito-idp:AdminCreateUser',
      'cognito-idp:AdminUpdateUserAttributes',
      'cognito-idp:AdminDeleteUser',
    ],
    resources: [userPool.userPoolArn],
  }));
}
