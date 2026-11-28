import { getDeploymentProfile } from '../../scripts/amplify-migration-environment.mjs';

export function getFunctionName(name: string, branchName: string): string {
  return `${name}-${branchName}${getDeploymentProfile(branchName).functionNameSuffix ?? ''}`;
}
