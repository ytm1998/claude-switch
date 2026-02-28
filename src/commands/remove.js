import inquirer from 'inquirer';
import {
  removeProfile,
  getProfiles,
  getProfileNames,
  getCurrentProfileName
} from '../config/manager.js';
import { printSuccess, printError, printWarning, printInfo } from '../utils/logger.js';
import chalk from 'chalk';

/**
 * Remove a relay profile
 */
export async function remove(name = null) {
  const profileNames = getProfileNames();

  if (profileNames.length === 0) {
    printError('No relay profiles configured.');
    return;
  }

  let nameToRemove = name;

  // Interactive selection if no name provided in CLI mode
  if (!nameToRemove) {
    const { profile } = await inquirer.prompt([{
      type: 'list',
      name: 'profile',
      message: 'Which profile do you want to remove?',
      choices: profileNames.map(name => {
        const isCurrent = name === getCurrentProfileName();
        const label = isCurrent ? `${name} ${chalk.yellow('[current]')}` : name;
        return {
          name: label,
          value: name,
          short: name
        };
      })
    }]);

    nameToRemove = profile;
  }

  if (!getProfiles()[nameToRemove]) {
    printError(`Profile "${nameToRemove}" not found.`);
    printInfo('Available profiles:');
    profileNames.forEach(name => console.log(chalk.dim(`  - ${name}`)));
    return;
  }

  const wasCurrent = getCurrentProfileName() === nameToRemove;

  removeProfile(nameToRemove);
  printSuccess(`Profile "${nameToRemove}" removed.`);

  if (wasCurrent) {
    printWarning('This was the active profile. Please select another profile.');
  }
}
