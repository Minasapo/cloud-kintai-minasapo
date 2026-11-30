import * as AdminQueries from './api/AdminQueries/resource';
import * as data from './data/resource';
import * as auth from './auth/resource';
import * as customResource1b080f88 from './custom/customResource1b080f88/resource';
import * as AdminQueriesf7a7d2e5 from './function/AdminQueriesf7a7d2e5/resource';
import * as garakuSendMail from './function/garakuSendMail/resource';
import * as storage from './storage/resource';
import { defineBackend } from '@aws-amplify/backend';
import { Tags } from 'aws-cdk-lib';
import {
  getAmplifyMigrationEnvironment,
  getDeploymentProfile,
} from '../scripts/amplify-migration-environment.mjs';

const backend = defineBackend({
  data: data.data,
  auth: auth.auth,
  AdminQueriesf7a7d2e5: AdminQueriesf7a7d2e5.AdminQueriesf7a7d2e5,
  garakuSendMail: garakuSendMail.garakuSendMail,
  storage: storage.storage,
});

export type Backend = typeof backend;

const adminQueriesApi = AdminQueries.defineAdminQueriesApi(backend);
const customResource = customResource1b080f88.defineCustomResource1b080f88(backend);

data.applyEscapeHatches(backend);
auth.applyEscapeHatches(backend);
AdminQueriesf7a7d2e5.applyEscapeHatches(backend);
garakuSendMail.applyEscapeHatches(backend);
storage.applyEscapeHatches(backend);

export function postRefactor() {
  customResource.postRefactor();
  storage.postRefactor(backend);
  Tags.of(backend.stack).add('gen2-migration/post-refactor', 'true');
}

const branchName = process.env.AWS_BRANCH ?? 'sandbox';
const migrationEnvironment = getAmplifyMigrationEnvironment(process.env.AWS_BRANCH);
if (migrationEnvironment.resourcePhase === 'post-refactor') {
  postRefactor();
}
if (migrationEnvironment.resourcePhase === 'native') {
  // Lets the backup plan select the DynamoDB tables created by this deployment.
  Tags.of(backend.data.stack).add('user:Stack', branchName);
}

if (getDeploymentProfile(process.env.AWS_BRANCH).frontendResources) {
  backend.addOutput({
    custom: {
      migration: {
        branch: branchName,
        accountId: backend.stack.account,
        region: backend.stack.region,
        resourcePhase: migrationEnvironment.resourcePhase,
        graphqlEndpoint: backend.data.resources.cfnResources.cfnGraphqlApi.attrGraphQlUrl,
        adminQueriesEndpoint: adminQueriesApi.url.slice(0, -1),
      },
    },
  });
}
