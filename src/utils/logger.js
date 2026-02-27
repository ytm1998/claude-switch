import chalk from 'chalk';

export function printSuccess(message) {
  console.log(chalk.green('✓'), chalk.green(message));
}

export function printError(message) {
  console.log(chalk.red('✗'), chalk.red(message));
}

export function printWarning(message) {
  console.log(chalk.yellow('⚠'), chalk.yellow(message));
}

export function printInfo(message) {
  console.log(chalk.blue('ℹ'), chalk.blue(message));
}

export function printHeader(title) {
  console.log();
  console.log(chalk.bold.cyan('═'.repeat(title.length + 8)));
  console.log(chalk.bold.cyan(`   ${title}   `));
  console.log(chalk.bold.cyan('═'.repeat(title.length + 8)));
  console.log();
}

export function printProfile(profile, isCurrent = false) {
  const currentMark = isCurrent ? chalk.green(' [CURRENT]') : '';
  console.log(`${chalk.bold(profile.name)}${currentMark}`);
  console.log(`  ${chalk.gray('URL:')} ${profile.url}`);
  if (profile.models && profile.models.length > 0) {
    console.log(`  ${chalk.gray('Models:')} ${profile.models.join(', ')}`);
  }
  if (profile.model) {
    console.log(`  ${chalk.gray('Default Model:')} ${profile.model}`);
  }
  if (profile.notes) {
    console.log(`  ${chalk.gray('Notes:')} ${profile.notes}`);
  }
  console.log();
}
