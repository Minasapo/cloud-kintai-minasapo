import type {
  DeploymentProfile,
  DeploymentProfiles,
} from "../../scripts/amplify-migration-environment.mjs";

declare const profiles: DeploymentProfiles;
export default profiles;
export type { DeploymentProfile };
