import { defineStorage } from '@aws-amplify/backend';
import { CfnResource, Tags } from 'aws-cdk-lib';
import type { Backend } from '../backend';
import { getMigratedGen1Resources } from '../migrationResources';
import {
  getAmplifyMigrationEnvironment,
  getDeploymentProfile,
} from '../../scripts/amplify-migration-environment.mjs';

const branchName = process.env.AWS_BRANCH ?? 'sandbox';
const storageProfile = getDeploymentProfile(branchName).storage ?? {};

export const storage = defineStorage({
  name: `${storageProfile.namePrefix ?? 'cloudKintaiStorage'}-${branchName}`,
  access: (allow) => {
    const access = {
      'public/*': [allow.authenticated.to(['write', 'read', 'delete'])],
      'protected/{entity_id}/*': [
        allow.authenticated.to(['read']),
        allow.entity('identity').to(['write', 'delete']),
      ],
      'private/{entity_id}/*': [
        allow.entity('identity').to(['write', 'read', 'delete']),
      ],
    };
    return storageProfile.uploadsPath
      ? { ...access, 'uploads/*': [allow.authenticated.to(['write'])] }
      : access;
  },
});

export function postRefactor(backend: Backend) {
  const resources = getMigratedGen1Resources(branchName);
  if (!resources) {
    throw new Error(`Storage migration resources are not verified for branch ${branchName}`);
  }
  const s3Bucket = backend.storage.resources.cfnResources.cfnBucket;
  s3Bucket.bucketName = resources.storageBucketName;
  const { gen1Environment } = getAmplifyMigrationEnvironment(branchName);
  if (!gen1Environment) {
    throw new Error(`Storage migration requires a Gen 1 environment for branch ${branchName}`);
  }
  Tags.of(s3Bucket).add('user:Stack', gen1Environment);
}

export function applyEscapeHatches(backend: Backend) {
  const s3Bucket = backend.storage.resources.cfnResources.cfnBucket;
  if (storageProfile.versioning) {
    s3Bucket.versioningConfiguration = { status: 'Enabled' };
  }
  s3Bucket.bucketEncryption = {
    serverSideEncryptionConfiguration: [
      {
        serverSideEncryptionByDefault: {
          sseAlgorithm: 'AES256',
        },
        bucketKeyEnabled: false,
      },
    ],
  };
  for (const cfnResource of backend.storage.stack.node
    .findAll()
    .filter(
      (c) =>
        CfnResource.isCfnResource(c) &&
        ['AWS::S3::Bucket', 'Custom::S3AutoDeleteObjects'].includes(
          c.cfnResourceType
        )
    )) {
    (cfnResource as CfnResource).addOverride('UpdateReplacePolicy', 'Retain');
    (cfnResource as CfnResource).addOverride('DeletionPolicy', 'Retain');
  }
}
