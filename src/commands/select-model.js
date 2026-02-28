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
 * Select a model for the current profile
 */
export async function selectModel(modelName = null) {
  const currentName = getCurrentProfileName();
  const profile = getCurrentProfile();

  if (!profile) {
    printError('No profile selected.');
    printInfo('Select a profile first: claude-switch select');
    return;
  }

  if (!profile.models || profile.models.length === 0) {
    printError(`Profile "${currentName}" has no models configured.`);
    printInfo('Add models to the profile first: claude-switch add');
    return;
  }

  let selectedModel = modelName;

  if (!selectedModel) {
    const { model } = await inquirer.prompt([
      {
        type: 'list',
        name: 'model',
        message: `Select a model for "${currentName}":`,
        choices: profile.models,
        default: profile.model || profile.models[0]
      }
    ]);
    selectedModel = model;
  }

  if (!profile.models.includes(selectedModel)) {
    printError(`Model "${selectedModel}" not found in profile "${currentName}".`);
    printInfo(`Available models: ${profile.models.join(', ')}`);
    return;
  }

  const updatedProfile = {
    ...profile,
    model: selectedModel
  };

  updateProfile(currentName, updatedProfile);
  printSuccess(`Model changed to: ${selectedModel}`);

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