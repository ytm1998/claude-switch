import chalk from 'chalk';
import fs from 'fs/promises';
import path from 'path';
import { printSuccess, printError, printInfo } from '../utils/logger.js';

const ZSHRC_PATH = path.join(process.env.HOME, '.zshrc');
const INIT_MARKER_START = '# >>> claude-switch init >>>';
const INIT_MARKER_END = '# <<< claude-switch init <<<';

/**
 * Initialize claude-switch in the shell
 */
export async function init() {
  try {
    // Check if already initialized
    const zshrcContent = await fs.readFile(ZSHRC_PATH, 'utf-8').catch(() => '');

    if (zshrcContent.includes(INIT_MARKER_START)) {
      printInfo('claude-switch is already initialized in your shell.');
      printInfo('To reload changes, run: source ~/.zshrc');
      return;
    }

    // Add init code to .zshrc
    const initCode = `

${INIT_MARKER_START}
# Claude relay switcher
if command -v claude-switch &>/dev/null; then
  # Export current profile on shell start
  eval "$(claude-switch export 2>/dev/null || true)"

  # Function to switch relays
  cs() {
    if [ -n "$1" ]; then
      claude-switch select "$1"
    else
      claude-switch select
    fi
    if [ $? -eq 0 ]; then
      eval "$(claude-switch export)"
    fi
  }
fi
${INIT_MARKER_END}
`;

    await fs.appendFile(ZSHRC_PATH, initCode);

    printSuccess('claude-switch initialized successfully!');
    printInfo('Please run the following command to apply changes:');
    console.log(chalk.dim('  source ~/.zshrc'));
    printInfo('');
    printInfo('Then you can use:');
    console.log(chalk.dim('  cs              - Select a relay profile interactively'));
    console.log(chalk.dim('  cs <name>       - Select a relay profile by name'));
    console.log(chalk.dim('  claude-switch   - List all profiles'));

  } catch (error) {
    printError(`Failed to initialize: ${error.message}`);
  }
}
