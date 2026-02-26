import {
  getProfiles,
  getCurrentProfileName,
  getProfileNames
} from '../config/manager.js';
import { printHeader, printProfile, printInfo } from '../utils/logger.js';
import chalk from 'chalk';

/**
 * List all relay profiles
 */
export async function list() {
  const profileNames = getProfileNames();

  if (profileNames.length === 0) {
    printInfo('No relay profiles configured.');
    console.log(chalk.dim('  Add a profile: claude-switch add'));
    return;
  }

  printHeader('Relay Profiles');

  // Sort: current first, then alphabetically
  const sortedNames = [...profileNames].sort((a, b) => {
    const aIsCurrent = a === getCurrentProfileName();
    const bIsCurrent = b === getCurrentProfileName();
    if (aIsCurrent) return -1;
    if (bIsCurrent) return 1;
    return a.localeCompare(b);
  });

  sortedNames.forEach(name => {
    const profile = getProfiles()[name];
    const isCurrent = name === getCurrentProfileName();
    printProfile({ name, ...profile }, isCurrent);
  });
}
