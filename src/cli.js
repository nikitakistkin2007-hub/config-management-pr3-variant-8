'use strict';

const { readFileSync, writeFileSync } = require('node:fs');
const { parseProgram } = require('./assembler');
const { encodeProgram, formatBytes } = require('./machine-code');

const help = 'assemble <исходник.asm> <программа.bin> [--test]';
const ASSEMBLER_ARGUMENT_COUNT = 3;

/** Runs the assembler with the supplied command line arguments. */
function main(args) {
  if (!args.length || args[0] === '--help') {
    console.log(help);
    return;
  }
  const [command, source, output, option, ...extra] = args;
  if (command !== 'assemble' || args.length < ASSEMBLER_ARGUMENT_COUNT) {
    throw new Error(help);
  }
  if (!source || !output || (option && option !== '--test') || extra.length) {
    throw new Error(help);
  }
  const instructions = parseProgram(readFileSync(source, 'utf8'));
  const bytes = encodeProgram(instructions);
  writeFileSync(output, bytes);
  console.log(`Ассемблировано команд: ${instructions.length}`);
  if (option === '--test') console.log(formatBytes(bytes));
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`Ошибка: ${error.message}`);
  process.exitCode = 1;
}
