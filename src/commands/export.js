import {
  getCurrentProfile,
  getCurrentProfileName
} from '../config/manager.js';

/**
 * Export current profile as shell environment variables
 */
export async function exportCmd() {
  const currentName = getCurrentProfileName();
  const profile = getCurrentProfile();

  if (!profile) {
    // silently exit if no profile selected
    // this allows the shell init to not error
    process.exit(0);
  }

  // Output export statements
  console.log(`export ANTHROPIC_BASE_URL="${profile.url}"`);

  if (profile.authToken) {
    console.log(`export ANTHROPIC_AUTH_TOKEN="${profile.authToken}"`);
  } else {
    // Clear auth token if not set in profile
    console.log('unset ANTHROPIC_AUTH_TOKEN');
  }

  if (profile.model) {
    console.log(`export ANTHROPIC_MODEL="${profile.model}"`);
  } else {
    // Clear model if not set in profile
    console.log('unset ANTHROPIC_MODEL');
  }
}
