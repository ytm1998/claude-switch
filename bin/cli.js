#!/usr/bin/env node

import { Command } from 'commander';
import { init } from '../src/commands/init.js';
import { select } from '../src/commands/select.js';
import { add } from '../src/commands/add.js';
import { remove } from '../src/commands/remove.js';
import { list } from '../src/commands/list.js';
import { current } from '../src/commands/current.js';
import { exportCmd } from '../src/commands/export.js';
import { removeModel } from '../src/commands/remove-model.js';
import { selectModel } from '../src/commands/select-model.js';
import { addModel } from '../src/commands/add-model.js';

const program = new Command();

program
  .name('claude-switch')
  .description('Claude 中转服务器管理')
  .version('1.1.0');

program
  .command('init')
  .description('Initialize claude-switch in your shell')
  .action(init);

program
  .command('select [name]')
  .description('Select a relay profile (interactive if no name provided)')
  .action(select);

program
  .command('add')
  .description('Add a new relay profile')
  .action(add);

program
  .command('remove [name]')
  .alias('rm')
  .description('Remove a relay profile')
  .action(remove);

program
  .command('list')
  .alias('ls')
  .description('List all relay profiles')
  .action(list);

program
  .command('current')
  .description('Show current relay profile')
  .action(current);

program
  .command('export')
  .description('Export current profile as environment variables')
  .action(exportCmd);

program
  .command('remove-model [name]')
  .alias('rm-model')
  .description('Remove a model from a profile (interactive if no name provided)')
  .action(removeModel);

program
  .command('select-model [model]')
  .alias('sm')
  .description('Select a model for the current profile (interactive if no model provided)')
  .action(selectModel);

program
  .command('add-model [model]')
  .alias('am')
  .description('Add a new model to the current profile (interactive if no model provided)')
  .action(addModel);

program
  .command('help')
  .description('Show help information')
  .action(() => {
    program.outputHelp();
  });

// Default command - list profiles
program.action(list);

program.parse(process.argv);
