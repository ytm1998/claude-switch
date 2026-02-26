import {
  getCurrentProfile,
  getCurrentProfileName
} from '../config/manager.js';
import { printHeader, printProfile, printInfo } from '../utils/logger.js';
import chalk from 'chalk';

/**
 * Show current relay profile
 */
export async function current() {
  const currentName = getCurrentProfileName();

  if (!currentName) {
    printInfo('No active relay profile.');
    console.log(chalk.dim('  Select a profile: claude-switch select'));
    return;
  }

  const profile = getCurrentProfile();

  if (!profile) {
    printError(`Current profile "${currentName}" not found.`);
    printInfo('Please select a valid profile: claude-switch select');
    return;
  }

  printHeader('Current Profile');
  console.log(chalk.bold('Name:'), currentName);
  console.log(chalk.gray('URL:'), profile.url);
  if (profile.apiKey) {
    const maskedKey = profile.apiKey.substring(0, 4) + '...' + profile.apiKey.substring(profile.apiKey.length - 4);
    console.log(chalk.gray('API Key:'), maskedKey);
  }
  if (profile.endpoint) {
    console.log(chalk.gray('Endpoint:'), profile.endpoint);
  }
  if (profile.notes) {
    console.log(chalk.gray('Notes:'), profile.notes);
  }
  console.log();
}
