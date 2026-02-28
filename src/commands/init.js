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

    let initCode = `

${INIT_MARKER_START}
# Claude relay switcher
if command -v claude-switch &>/dev/null; then
  # Export current profile on shell start
  eval "$(claude-switch export 2>/dev/null || true)"

  # Function to switch relays
  cs() {
    claude-switch "$@"
    if [ $? -eq 0 ]; then
      eval "$(claude-switch export)"
    fi
  }
fi
${INIT_MARKER_END}
`;

    if (zshrcContent.includes(INIT_MARKER_START)) {
      // Replace existing init code
      const startIndex = zshrcContent.indexOf(INIT_MARKER_START);
      const endIndex = zshrcContent.indexOf(INIT_MARKER_END, startIndex) + INIT_MARKER_END.length;
      const newZshrcContent = zshrcContent.substring(0, startIndex) + initCode + zshrcContent.substring(endIndex);
      await fs.writeFile(ZSHRC_PATH, newZshrcContent);
      printSuccess('claude-switch initialized successfully!');
      printInfo('Please run the following command to apply changes:');
      console.log(chalk.dim('  source ~/.zshrc'));
      printInfo('');
      printInfo('Then you can use:');
      console.log(chalk.dim('  cs              - List all relay profiles'));
      console.log(chalk.dim('  cs select       - Select a relay profile interactively'));
      console.log(chalk.dim('  cs remove       - Remove a relay profile'));
      console.log(chalk.dim('  cs add          - Add a new relay profile'));
      console.log(chalk.dim('  cs list         - List all relay profiles'));
      console.log(chalk.dim('  cs current      - Show current relay profile'));
      console.log(chalk.dim('  cs add-model    - Add a model to the current profile'));
      console.log(chalk.dim('  cs select-model - Select a model for the current profile'));
      console.log(chalk.dim('  cs remove-model - Remove a model from a profile'));
    } else {
      // Add init code to .zshrc
      await fs.appendFile(ZSHRC_PATH, initCode);
      printSuccess('claude-switch initialized successfully!');
      printInfo('Please run the following command to apply changes:');
      console.log(chalk.dim('  source ~/.zshrc'));
      printInfo('');
      printInfo('Then you can use:');
      console.log(chalk.dim('  cs              - List all relay profiles'));
      console.log(chalk.dim('  cs select       - Select a relay profile interactively'));
      console.log(chalk.dim('  cs remove       - Remove a relay profile'));
      console.log(chalk.dim('  cs add          - Add a new relay profile'));
      console.log(chalk.dim('  cs list         - List all relay profiles'));
      console.log(chalk.dim('  cs current      - Show current relay profile'));
      console.log(chalk.dim('  cs add-model    - Add a model to the current profile'));
      console.log(chalk.dim('  cs select-model - Select a model for the current profile'));
      console.log(chalk.dim('  cs remove-model - Remove a model from a profile'));
    }

  } catch (error) {
    printError(`Failed to initialize: ${error.message}`);
  }
}
