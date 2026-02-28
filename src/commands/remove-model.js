import inquirer from 'inquirer';
import fs from 'fs';
import path from 'path';
import {
  getProfiles,
  getProfileNames,
  updateProfile,
  getCurrentProfileName
} from '../config/manager.js';
import { printSuccess, printError, printWarning, printInfo } from '../utils/logger.js';

/**
 * Remove a model from a profile's model list
 */
export async function removeModel(profileName = null) {
  const profileNames = getProfileNames();

  if (profileNames.length === 0) {
    printInfo('No profiles configured.');
    return;
  }

  let targetProfileName = profileName;

  if (!targetProfileName) {
    const { selectedProfile } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedProfile',
        message: 'Select a profile:',
        choices: profileNames,
        default: getCurrentProfileName()
      }
    ]);
    targetProfileName = selectedProfile;
  }

  const profiles = getProfiles();
  const profile = profiles[targetProfileName];

  if (!profile) {
    printError(`Profile "${targetProfileName}" not found.`);
    return;
  }

  if (!profile.models || profile.models.length === 0) {
    printInfo(`Profile "${targetProfileName}" has no models configured.`);
    return;
  }

  const { modelsToRemove } = await inquirer.prompt([
    {
      type: 'checkbox',
      name: 'modelsToRemove',
      message: 'Select models to remove (use space to select, enter to confirm):',
      choices: profile.models
    }
  ]);

  if (modelsToRemove.length === 0) {
    printInfo('No models selected for removal.');
    return;
  }

  const updatedModels = profile.models.filter(model => !modelsToRemove.includes(model));

  let newDefaultModel = profile.model;
  
  if (modelsToRemove.includes(profile.model)) {
    if (updatedModels.length > 0) {
      const { newDefault } = await inquirer.prompt([
        {
          type: 'list',
          name: 'newDefault',
          message: 'The default model was removed. Select a new default model:',
          choices: updatedModels,
          default: updatedModels[0]
        }
      ]);
      newDefaultModel = newDefault;
    } else {
      newDefaultModel = '';
    }
  }

  updateProfile(targetProfileName, {
    ...profile,
    models: updatedModels,
    model: newDefaultModel
  });

  printSuccess(`Removed ${modelsToRemove.length} model(s) from "${targetProfileName}": ${modelsToRemove.join(', ')}`);

  if (updatedModels.length > 0) {
    printSuccess(`Remaining models: ${updatedModels.join(', ')}`);
    printSuccess(`Default model: ${newDefaultModel}`);
  } else {
    printWarning(`No models remaining in "${targetProfileName}".`);
  }

  // Update ~/.claude/settings.json if this is the current profile
  if (targetProfileName === getCurrentProfileName()) {
    const updatedProfile = {
      ...profile,
      models: updatedModels,
      model: newDefaultModel
    };
    updateClaudeSettings(updatedProfile);
  }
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

  // Write settings to file
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
}