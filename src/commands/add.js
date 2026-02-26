import inquirer from 'inquirer';
import {
  addProfile,
  hasProfile,
  getProfileNames
} from '../config/manager.js';
import { printSuccess, printError, printWarning } from '../utils/logger.js';

/**
 * Add a new relay profile
 */
export async function add() {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: 'Profile name:',
      validate: (input) => {
        if (!input || !input.trim()) {
          return 'Name is required';
        }
        if (hasProfile(input)) {
          return 'A profile with this name already exists';
        }
        return true;
      }
    },
    {
      type: 'input',
      name: 'url',
      message: 'Base URL (ANTHROPIC_BASE_URL):',
      default: 'https://api.anthropic.com',
      validate: (input) => {
        if (!input || !input.trim()) {
          return 'URL is required';
        }
        try {
          new URL(input);
          return true;
        } catch {
          return 'Invalid URL format';
        }
      }
    },
    {
      type: 'input',
      name: 'authToken',
      message: 'Auth Token (ANTHROPIC_AUTH_TOKEN):',
      default: ''
    },
    {
      type: 'input',
      name: 'model',
      message: 'Model (ANTHROPIC_MODEL, optional):',
      default: ''
    },
    {
      type: 'input',
      name: 'notes',
      message: 'Notes (optional):',
      default: ''
    }
  ]);

  addProfile(answers.name, {
    url: answers.url,
    authToken: answers.authToken,
    model: answers.model,
    notes: answers.notes
  });

  printSuccess(`Profile "${answers.name}" added successfully.`);

  // Set as current if it's the first profile
  if (getProfileNames().length === 1) {
    const { setCurrentProfileName } = await import('../config/manager.js');
    setCurrentProfileName(answers.name);
    printWarning(`"${answers.name}" is now the active profile.`);
  }
}
