// Deployment profiles keyed by Amplify Hosting branch name ("sandbox" when AWS_BRANCH is unset).
// This public repository ships an empty registry, so every branch is deployed as a fresh Gen 2 environment.
// To migrate an existing Gen 1 environment, define its profile in a private fork of this file or in the
// AMPLIFY_DEPLOYMENT_PROFILES Hosting environment variable (JSON keyed by branch, replaces entries per branch).
// See docs-site/docs/developer/amplify/gen1-to-gen2-migration.md. Never commit real environment IDs here.

export default Object.freeze({});
