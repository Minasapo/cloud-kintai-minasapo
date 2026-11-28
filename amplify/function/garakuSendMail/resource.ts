import { defineFunction } from '@aws-amplify/backend';
import { Stack } from 'aws-cdk-lib';
import { PolicyStatement } from 'aws-cdk-lib/aws-iam';
import type { Backend } from '../../backend';
import { getEmailSettings } from '../../migrationResources';
import { getFunctionName } from '../functionNames';

const branchName = process.env.AWS_BRANCH ?? 'sandbox';
const functionName = getFunctionName('garakuSendMail', branchName);
const emailSettings = getEmailSettings(branchName);
const additionalAllowedRecipients = [
  process.env.MAIL_ADDITIONAL_ALLOWED_RECIPIENTS,
  process.env.VITE_ADMIN_AUDIT_MAIL_ADDRESS,
  process.env.VITE_ADMIN_NOTIFICATION_EMAILS,
]
  .filter(Boolean)
  .join(',');

export const garakuSendMail = defineFunction({
  entry: './index.mjs',
  name: functionName,
  timeoutSeconds: 25,
  memoryMB: 128,
  environment: {
    ENV: `${branchName}`,
    EMAIL_FROM: emailSettings?.from ?? '',
    REGION: emailSettings?.region ?? '',
    MAIL_ADDITIONAL_ALLOWED_RECIPIENTS: additionalAllowedRecipients,
  },
  runtime: 22,
});

export function applyEscapeHatches(backend: Backend) {
  backend.garakuSendMail.resources.cfnResources.cfnFunction.functionName = functionName;
  const lambda = backend.garakuSendMail.resources.lambda;
  const staffTable = backend.data.resources.tables.Staff;
  backend.garakuSendMail.resources.cfnResources.cfnFunction.addPropertyOverride(
    'Environment.Variables.STAFF_TABLE_NAME',
    staffTable.tableName,
  );
  if (emailSettings) {
    lambda.addToRolePolicy(new PolicyStatement({
      actions: ['ses:SendEmail'],
      resources: [Stack.of(lambda).formatArn({
        service: 'ses',
        region: emailSettings.region,
        resource: 'identity',
        resourceName: emailSettings.sesIdentity,
      })],
      conditions: {
        StringEquals: { 'ses:FromAddress': emailSettings.fromAddress },
      },
    }));
  }

  lambda.addToRolePolicy(new PolicyStatement({
    actions: ['dynamodb:Scan'],
    resources: [staffTable.tableArn],
    conditions: {
      'ForAllValues:StringEquals': {
        'dynamodb:Attributes': ['id', 'cognitoUserId', 'mailAddress'],
      },
      StringEquals: {
        'dynamodb:Select': 'SPECIFIC_ATTRIBUTES',
      },
    },
  }));
}
