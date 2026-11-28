import { defineAuth } from '@aws-amplify/backend';
import { CfnResource, Duration, Stack } from 'aws-cdk-lib';
import {
  getDeploymentProfile,
  isProductionDeployment,
  isProductionParallelDeployment,
} from '../../scripts/amplify-migration-environment.mjs';
import type { Backend } from '../backend';

const isProduction = isProductionDeployment(process.env.AWS_BRANCH);
const deploymentProfile = getDeploymentProfile(process.env.AWS_BRANCH);
const verificationEmailSubject =
  '\u3010\u30AF\u30E9\u30A6\u30C9\u52E4\u6020\u3011\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9\u8A8D\u8A3C\u306E\u304A\u77E5\u3089\u305B';
const productionVerificationEmailBody =
  '\u30af\u30e9\u30a6\u30c9\u52e4\u6020\u3092\u5229\u7528\u3059\u308b\u305f\u3081\u306b\u306f\u30e1\u30fc\u30eb\u8a8d\u8a3c\u304c\u5fc5\u8981\u3067\u3059\u3002<br>\n\u753b\u9762\u306b\u8868\u793a\u3055\u308c\u3066\u3044\u308b\u5165\u529b\u9805\u76ee\u306b\u6b21\u306e\u5024\u3092\u5165\u529b\u3057\u3066\u304f\u3060\u3055\u3044\u3002<br><br>\n\u30b3\u30fc\u30c9\uff1a{####}';

export const auth = defineAuth({
  loginWith: {
    email: {
      verificationEmailSubject,
      verificationEmailBody: () => isProduction ? productionVerificationEmailBody :
        '\u30AF\u30E9\u30A6\u30C9\u52E4\u6020\u3092\u5229\u7528\u3059\u308B\u305F\u3081\u306B\u306F\u30E1\u30FC\u30EB\u8A8D\u8A3C\u304C\u5FC5\u8981\u3067\u3059\u3002<br>\n\u753B\u9762\u306B\u8868\u793A\u3055\u308C\u3066\u3044\u308B\u5165\u529B\u9805\u76EE\u306B\u6B21\u306E\u5024\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002<br><br>\n\u30B3\u30FC\u30C9\uFF1A{####}<br><br><br>\n\u203B\u3053\u306E\u30E1\u30FC\u30EB\u306B\u304A\u5FC3\u5F53\u305F\u308A\u304C\u306A\u3044\u5834\u5408\u306F\u3001\u304A\u624B\u6570\u3067\u3059\u304C\u7834\u68C4\u3057\u3066\u3044\u305F\u3060\u3051\u307E\u3059\u3088\u3046\u304A\u9858\u3044\u3044\u305F\u3057\u307E\u3059\u3002',
    },
  },
  userAttributes: {
    email: {
      required: true,
      mutable: true,
    },
    'custom:owner': {
      mutable: true,
      dataType: 'Number',
      min: 0,
      max: 1,
    },
  },
  multifactor: {
    mode: 'OFF',
  },
});

export function applyEscapeHatches(backend: Backend) {
  const cfnUserPool = backend.auth.resources.cfnResources.cfnUserPool;
  cfnUserPool.usernameAttributes = ['email'];
  if (isProduction) {
    const email = deploymentProfile.email;
    if (email) {
      cfnUserPool.emailConfiguration = {
        emailSendingAccount: 'DEVELOPER',
        from: email.from,
        sourceArn: Stack.of(cfnUserPool).formatArn({
          service: 'ses', region: email.region,
          resource: 'identity', resourceName: email.sesIdentity,
        }),
      };
    }
    cfnUserPool.verificationMessageTemplate = {
      defaultEmailOption: 'CONFIRM_WITH_CODE',
      emailSubject: verificationEmailSubject,
      emailMessage: productionVerificationEmailBody,
      smsMessage: 'Your verification code is {####}.',
    };
    cfnUserPool.adminCreateUserConfig = {
      allowAdminCreateUserOnly: isProductionParallelDeployment(process.env.AWS_BRANCH),
      inviteMessageTemplate: {
        emailSubject: '\u3010\u30af\u30e9\u30a6\u30c9\u52e4\u6020\u3011\u4eee\u30d1\u30b9\u30ef\u30fc\u30c9\u767a\u884c\u306e\u304a\u77e5\u3089\u305b',
        emailMessage:
          '\u30af\u30e9\u30a6\u30c9\u52e4\u6020\u306b\u62db\u5f85\u3055\u308c\u307e\u3057\u305f\u3002<br><br>\n' +
          (deploymentProfile.appUrl
            ? `${deploymentProfile.appUrl}<br><br>\n\u4e0a\u8a18\u306eURL\u306b\u30a2\u30af\u30bb\u30b9\u3057\u3001`
            : '') +
          '\u4ee5\u4e0b\u306e\u30e6\u30fc\u30b6\u30fcID\u3001\u4eee\u30d1\u30b9\u30ef\u30fc\u30c9\u3067\u30ed\u30b0\u30a4\u30f3\u3057\u3066\u304f\u3060\u3055\u3044\u3002<br><br>\n\u30e6\u30fc\u30b6\u30fc\u540d\uff1a{username}<br>\n\u4eee\u30d1\u30b9\u30ef\u30fc\u30c9\uff1a{####}<br><br>\n\u4eee\u30d1\u30b9\u30ef\u30fc\u30c9\u3067\u30ed\u30b0\u30a4\u30f3\u5f8c\u3001\u3054\u81ea\u8eab\u3067\u4f7f\u7528\u3059\u308b\u30d1\u30b9\u30ef\u30fc\u30c9\u3078\u5909\u66f4\u304c\u5fc5\u8981\u3067\u3059\u3002<br>\n\u307e\u305f\u3001\u767b\u9332\u3057\u305f\u30d1\u30b9\u30ef\u30fc\u30c9\u306f\u7d76\u5bfe\u306b\u4ed6\u4eba\u3078\u6559\u3048\u306a\u3044\u3067\u304f\u3060\u3055\u3044\u3002',
        smsMessage: 'Your username is {username} and temporary password is {####}.',
      },
    };
    cfnUserPool.usernameConfiguration = { caseSensitive: false };
    cfnUserPool.userAttributeUpdateSettings = {
      attributesRequireVerificationBeforeUpdate: ['email'],
    };
    cfnUserPool.accountRecoverySetting = {
      recoveryMechanisms: [
        { name: 'verified_email', priority: 1 },
        { name: 'verified_phone_number', priority: 2 },
      ],
    };
  }
  cfnUserPool.policies = {
    passwordPolicy: {
      minimumLength: 8,
      requireLowercase: false,
      requireNumbers: false,
      requireSymbols: false,
      requireUppercase: false,
      temporaryPasswordValidityDays: 7,
    },
  };
  const cfnIdentityPool = backend.auth.resources.cfnResources.cfnIdentityPool;
  cfnIdentityPool.allowUnauthenticatedIdentities = false;
  const userPool = backend.auth.resources.userPool;
  const nativeUserPoolClient = userPool.addClient('NativeAppClient', {
    refreshTokenValidity: Duration.days(30),
    enableTokenRevocation: true,
    enablePropagateAdditionalUserContextData: false,
    authSessionValidity: Duration.minutes(3),
    disableOAuth: true,
    generateSecret: false,
  });
  const cognitoProviders =
    backend.auth.resources.cfnResources.cfnIdentityPool
      .cognitoIdentityProviders;
  if (cognitoProviders && Array.isArray(cognitoProviders)) {
    cognitoProviders.push({
      clientId: nativeUserPoolClient.userPoolClientId,
      providerName: `cognito-idp.${backend.auth.stack.region}.amazonaws.com/${userPool.userPoolId}`,
    });
  }
  for (const cfnResource of backend.auth.stack.node
    .findAll()
    .filter(
      (c) =>
        CfnResource.isCfnResource(c) &&
        [
          'AWS::Cognito::UserPool',
          'AWS::Cognito::IdentityPool',
          'AWS::Cognito::UserPoolClient',
          'AWS::Cognito::IdentityPoolRoleAttachment',
          'AWS::Cognito::UserPoolGroup',
          'AWS::Cognito::UserPoolDomain',
          'AWS::Cognito::UserPoolIdentityProvider',
        ].includes(c.cfnResourceType)
    )) {
    (cfnResource as CfnResource).addOverride('UpdateReplacePolicy', 'Retain');
    (cfnResource as CfnResource).addOverride('DeletionPolicy', 'Retain');
  }
}
