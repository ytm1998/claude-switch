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
  const basicAnswers = await inquirer.prompt([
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
    }
  ]);

  const models = [];
  let addMoreModels = true;

  while (addMoreModels) {
    const modelAnswer = await inquirer.prompt([
      {
        type: 'input',
        name: 'model',
        message: `Add model (leave empty to finish, ${models.length} models added):`,
        validate: (input) => {
          if (!input || !input.trim()) {
            return true;
          }
          if (models.includes(input.trim())) {
            return 'Model already exists in the list';
          }
          return true;
        }
      }
    ]);

    if (modelAnswer.model && modelAnswer.model.trim()) {
      models.push(modelAnswer.model.trim());
    } else {
      addMoreModels = false;
    }
  }

  let defaultModel = '';
  if (models.length > 0) {
    const defaultModelAnswer = await inquirer.prompt([
      {
        type: 'list',
        name: 'defaultModel',
        message: 'Select default model:',
        choices: models,
        default: models[0]
      }
    ]);
    defaultModel = defaultModelAnswer.defaultModel;
  }

  const notesAnswer = await inquirer.prompt([
    {
      type: 'input',
      name: 'notes',
      message: 'Notes (optional):',
      default: ''
    }
  ]);

  addProfile(basicAnswers.name, {
    url: basicAnswers.url,
    authToken: basicAnswers.authToken,
    models: models,
    model: defaultModel,
    notes: notesAnswer.notes
  });

  printSuccess(`Profile "${basicAnswers.name}" added successfully.`);

  if (models.length > 0) {
    printSuccess(`Added ${models.length} model(s): ${models.join(', ')}`);
    printSuccess(`Default model: ${defaultModel}`);
  }

  if (getProfileNames().length === 1) {
    const { setCurrentProfileName } = await import('../config/manager.js');
    setCurrentProfileName(basicAnswers.name);
    printWarning(`"${basicAnswers.name}" is now the active profile.`);
  }
}
