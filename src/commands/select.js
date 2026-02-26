import inquirer from 'inquirer';
import {
  getProfiles,
  getCurrentProfileName,
  setCurrentProfileName,
  getProfile,
  getProfileNames
} from '../config/manager.js';
import { printSuccess, printError, printHeader, printProfile } from '../utils/logger.js';
import chalk from 'chalk';

/**
 * Select a relay profile
 */
export async function select(name = null) {
  const profileNames = getProfileNames();

  if (profileNames.length === 0) {
    printError('No relay profiles configured.');
    printInfo('Add a profile first: claude-switch add');
    return;
  }

  let selectedName = name;

  // Interactive selection if no name provided
  if (!selectedName) {
    printHeader('Select a Relay Profile');

    const { profile } = await inquirer.prompt([{
      type: 'list',
      name: 'profile',
      message: 'Which relay profile do you want to use?',
      choices: profileNames.map(name => {
        const isCurrent = name === getCurrentProfileName();
        const profile = getProfile(name);
        const label = isCurrent ? `${name} (current)` : name;
        return {
          name: label,
          value: name,
          short: name
        };
      })
    }]);

    selectedName = profile;
  }

  // Validate profile exists
  if (!getProfile(selectedName)) {
    printError(`Profile "${selectedName}" not found.`);
    printInfo('Available profiles:');
    profileNames.forEach(name => console.log(chalk.dim(`  - ${name}`)));
    return;
  }

  // Set as current
  setCurrentProfileName(selectedName);
  const profile = getProfile(selectedName);

  printSuccess(`Switched to: ${selectedName}`);
  printProfile({ name: selectedName, ...profile }, true);
}
