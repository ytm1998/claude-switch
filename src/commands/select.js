import inquirer from 'inquirer';
import fs from 'fs';
import path from 'path';
import {
  getProfiles,
  getCurrentProfileName,
  setCurrentProfileName,
  getProfile,
  getProfileNames
} from '../config/manager.js';
import { printSuccess, printError, printHeader, printProfile, printInfo } from '../utils/logger.js';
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
  let profile = getProfile(selectedName);

  // If profile has models, let user select a model
  if (profile.models && profile.models.length > 0) {
    const { selectedModel } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedModel',
        message: 'Select a model:',
        choices: profile.models,
        default: profile.model || profile.models[0]
      }
    ]);

    // Update profile with selected model
    profile = {
      ...profile,
      model: selectedModel
    };

    // Update profile in config
    const { updateProfile } = await import('../config/manager.js');
    updateProfile(selectedName, profile);
  }

  printSuccess(`Switched to: ${selectedName}`);
  printProfile({ name: selectedName, ...profile }, true);

  // Update ~/.claude/settings.json
  updateClaudeSettings(profile);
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
