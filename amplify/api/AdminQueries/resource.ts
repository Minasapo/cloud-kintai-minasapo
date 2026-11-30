import {
  RestApi,
  LambdaIntegration,
  AuthorizationType,
  CognitoUserPoolsAuthorizer,
  Cors,
  ResponseType,
} from 'aws-cdk-lib/aws-apigateway';
import { Policy, PolicyStatement } from 'aws-cdk-lib/aws-iam';
import { Stack } from 'aws-cdk-lib';
import type { Backend } from '../../backend';
import { getMigratedGen1Resources } from '../../migrationResources';

const branchName = process.env.AWS_BRANCH ?? 'sandbox';

export function defineAdminQueriesApi(backend: Backend) {
  const stack = backend.createStack('rest-api-stack-AdminQueries');
  const AdminQueriesApi = new RestApi(stack, 'RestApi', {
    restApiName: `AdminQueries-${branchName}`,
  });
  AdminQueriesApi.addGatewayResponse('Default4XX', {
    type: ResponseType.DEFAULT_4XX,
    responseHeaders: {
      'Access-Control-Allow-Origin': "'*'",
      'Access-Control-Allow-Headers':
        "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token'",
      'Access-Control-Allow-Methods':
        "'DELETE,GET,HEAD,OPTIONS,PATCH,POST,PUT'",
      'Access-Control-Expose-Headers': "'Date,X-Amzn-ErrorType'",
    },
  });
  AdminQueriesApi.addGatewayResponse('Default5XX', {
    type: ResponseType.DEFAULT_5XX,
    responseHeaders: {
      'Access-Control-Allow-Origin': "'*'",
      'Access-Control-Allow-Headers':
        "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token'",
      'Access-Control-Allow-Methods':
        "'DELETE,GET,HEAD,OPTIONS,PATCH,POST,PUT'",
      'Access-Control-Expose-Headers': "'Date,X-Amzn-ErrorType'",
    },
  });
  const AdminQueriesf7a7d2e5Integration = new LambdaIntegration(
    backend.AdminQueriesf7a7d2e5.resources.lambda
  );
  const authorizer = new CognitoUserPoolsAuthorizer(stack, 'AdminQueriesAuthorizer', {
    cognitoUserPools: [backend.auth.resources.userPool],
  });
  const methodOptions = {
    authorizationType: AuthorizationType.COGNITO,
    authorizer,
    authorizationScopes: ['aws.cognito.signin.user.admin'],
  };
  const migrationResources = getMigratedGen1Resources(branchName);
  if (migrationResources) {
    const gen1AdminQueriesApi = RestApi.fromRestApiAttributes(
      stack,
      'Gen1AdminQueriesApi',
      migrationResources.adminQueries
    );
    const gen1AdminQueriesPolicy = new Policy(stack, 'Gen1AdminQueriesPolicy', {
      statements: [
        new PolicyStatement({
          actions: ['execute-api:Invoke'],
          resources: [
            `${gen1AdminQueriesApi.arnForExecuteApi('POST', '/*')}`,
            `${gen1AdminQueriesApi.arnForExecuteApi('GET', '/*')}`,
            `${gen1AdminQueriesApi.arnForExecuteApi('PUT', '/*')}`,
            `${gen1AdminQueriesApi.arnForExecuteApi('DELETE', '/*')}`,
          ],
        }),
      ],
    });
    backend.auth.resources.authenticatedUserIamRole.attachInlinePolicy(
      gen1AdminQueriesPolicy
    );
  }
  const root = AdminQueriesApi.root;
  root.addCorsPreflight({ allowOrigins: Cors.ALL_ORIGINS, allowMethods: Cors.ALL_METHODS });
  root.addMethod('ANY', AdminQueriesf7a7d2e5Integration, methodOptions);
  const proxy = root.addProxy({
    anyMethod: true,
    defaultIntegration: AdminQueriesf7a7d2e5Integration,
    defaultMethodOptions: methodOptions,
  });
  proxy.addCorsPreflight({ allowOrigins: Cors.ALL_ORIGINS, allowMethods: Cors.ALL_METHODS });
  // /{proxy+} - all authenticated users
  backend.auth.resources.authenticatedUserIamRole.attachInlinePolicy(
    new Policy(stack, 'proxyAuthPolicy', {
      statements: [
        new PolicyStatement({
          actions: ['execute-api:Invoke'],
          resources: [
            AdminQueriesApi.arnForExecuteApi('POST', '/*'),
            AdminQueriesApi.arnForExecuteApi('GET', '/*'),
            AdminQueriesApi.arnForExecuteApi('PUT', '/*'),
            AdminQueriesApi.arnForExecuteApi('DELETE', '/*'),
          ],
        }),
      ],
    })
  );
  backend.addOutput({
    custom: {
      API: {
        AdminQueries: {
          endpoint: AdminQueriesApi.url.slice(0, -1),
          region: Stack.of(AdminQueriesApi).region,
          apiName: 'AdminQueries',
        },
      },
    },
  });
  return AdminQueriesApi;
}
