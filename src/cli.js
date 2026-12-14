'use strict';

const { readFileSync, writeFileSync } = require('node:fs');
const { parseOperand, parseProgram } = require('./assembler');
const { ADDRESS_BITS } = require('./instructions');
const { executeProgram, writeDump } = require('./interpreter');
const { encodeProgram, formatBytes } = require('./machine-code');

const assembleUsage = 'assemble <исходник.asm> <программа.bin> [--test]';
const runUsage = 'run <программа.bin> <дамп.json> <начало> <конец>';
const help = [assembleUsage, runUsage].join('\n');

/** Assembles a source file and displays bytes in test mode. */
function assemble([source, output, option, ...extra]) {
  if (!source || !output || extra.length) throw new Error(assembleUsage);
  if (option !== undefined && option !== '--test') {
    throw new Error(assembleUsage);
  }
  const instructions = parseProgram(readFileSync(source, 'utf8'));
  const bytes = encodeProgram(instructions);
  writeFileSync(output, bytes);
  console.log(`Ассемблировано команд: ${instructions.length}`);
  if (option === '--test') console.log(formatBytes(bytes));
}

/** Runs a binary file and writes the requested memory range. */
function run([program, dump, first, last, ...extra]) {
  if (!program || !dump || !first || !last || extra.length) {
    throw new Error(runUsage);
  }
  const start = parseOperand(first, ADDRESS_BITS);
  const end = parseOperand(last, ADDRESS_BITS);
  if (start > end) throw new Error('начальный адрес превышает конечный');

  const memory = executeProgram(readFileSync(program));
  writeDump(dump, memory, start, end);
}

/** Selects the assembler, interpreter or help command. */
function main([command, ...args]) {
  if (!command || command === '--help') {
    console.log(help);
    return;
  }
  if (command === 'assemble') return assemble(args);
  if (command === 'run') return run(args);
  throw new Error(help);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`Ошибка: ${error.message}`);
  process.exitCode = 1;
}
