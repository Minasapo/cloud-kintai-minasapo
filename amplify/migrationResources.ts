import {
  getDeploymentProfile,
  getDeploymentProfiles,
  type EmailSettings,
  type MigratedGen1Resources,
} from '../scripts/amplify-migration-environment.mjs';

export type { EmailSettings, MigratedGen1Resources };

export function getMigratedGen1Resources(branchName: string): MigratedGen1Resources | undefined {
  return getDeploymentProfile(branchName).migratedResources;
}

export function getMigratedGen1TableMappings() {
  return Object.entries(getDeploymentProfiles())
    .filter(([, profile]) => profile.migratedResources)
    .map(([branchName, profile]) => ({
      branchName,
      modelNameToTableNameMapping: { ...profile.migratedResources!.modelNameToTableNameMapping },
    }));
}

export function getEmailSettings(branchName: string): EmailSettings | undefined {
  return getDeploymentProfile(branchName).email;
}
