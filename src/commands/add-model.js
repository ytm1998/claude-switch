import inquirer from 'inquirer';
import fs from 'fs';
import path from 'path';
import {
  getCurrentProfile,
  getCurrentProfileName,
  updateProfile
} from '../config/manager.js';
import { printSuccess, printError, printInfo } from '../utils/logger.js';

/**
 * Add a new model to the current profile
 */
export async function addModel(modelName = null) {
  const currentName = getCurrentProfileName();
  const profile = getCurrentProfile();

  if (!profile) {
    printError('No profile selected.');
    printInfo('Select a profile first: claude-switch select');
    return;
  }

  const models = profile.models || [];
  const newModels = [];

  if (modelName) {
    newModels.push(modelName);
  } else {
    let addMoreModels = true;

    while (addMoreModels) {
      const { model } = await inquirer.prompt([
        {
          type: 'input',
          name: 'model',
          message: `Add model (leave empty to finish, ${newModels.length} new model(s) added):`,
          validate: (input) => {
            if (!input || !input.trim()) {
              return true;
            }
            const trimmedInput = input.trim();
            if (models.includes(trimmedInput)) {
              return 'Model already exists in the profile';
            }
            if (newModels.includes(trimmedInput)) {
              return 'Model already added in this session';
            }
            return true;
          }
        }
      ]);

      if (model && model.trim()) {
        newModels.push(model.trim());
      } else {
        addMoreModels = false;
      }
    }
  }

  if (newModels.length === 0) {
    printInfo('No models added.');
    return;
  }

  const updatedModels = [...models, ...newModels];
  let newDefaultModel = profile.model;

  if (!newDefaultModel && updatedModels.length > 0) {
    newDefaultModel = updatedModels[0];
  }

  const updatedProfile = {
    ...profile,
    models: updatedModels,
    model: newDefaultModel
  };

  updateProfile(currentName, updatedProfile);
  printSuccess(`Added ${newModels.length} model(s) to "${currentName}": ${newModels.join(', ')}`);
  printSuccess(`Total models: ${updatedModels.length}`);

  if (newDefaultModel) {
    printSuccess(`Default model: ${newDefaultModel}`);
  }

  updateClaudeSettings(updatedProfile);
}

/**
 * Update ~/.claude/settings.json with current profile
 */
function updateClaudeSettings(profile) {
  const claudeDir = path.join(process.env.HOME, '.claude');
  const settingsPath = path.join(claudeDir, 'settings.json');

  // Create .claude directory if it doesn't exist
  if (!fs.existsSync(claudeDir)) {
    fs.mkdirSync(claudeDir, { recursive: true });
  }

  // Read existing settings if file exists
  let existingSettings = {};
  if (fs.existsSync(settingsPath)) {
    try {
      existingSettings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
    } catch (error) {
      // If file is corrupted, use empty object
    }
  }

  // Build settings object with existing fields preserved
  const settings = {
    ...existingSettings,
    env: {
      ANTHROPIC_AUTH_TOKEN: profile.authToken || '',
      ANTHROPIC_BASE_URL: profile.url,
      ANTHROPIC_MODEL: profile.model || ''
    }
  };

  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
}