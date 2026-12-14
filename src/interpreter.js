'use strict';

const { closeSync, openSync, writeFileSync } = require('node:fs');
const { byName } = require('./instructions');
const { decodeInstruction } = require('./machine-code');

const LOAD_IMMEDIATE = byName.get('LOADI').opcode;
const LOAD = byName.get('LOAD').opcode;
const STORE = byName.get('STORE').opcode;
const ABS = byName.get('ABS').opcode;
const ZERO_CELL = 0;
const DUMP_BLOCK_SIZE = 4096;

/** Executes a binary program and returns its separate, sparse data memory. */
function executeProgram(bytes) {
  const memory = new Map();
  let accumulator = ZERO_CELL;
  let offset = 0;

  while (offset < bytes.length) {
    const { fields, nextOffset } = decodeInstruction(bytes, offset);
    switch (fields.A) {
      case LOAD_IMMEDIATE:
        accumulator = fields.B;
        break;
      case LOAD:
        accumulator = memory.get(fields.B) ?? ZERO_CELL;
        break;
      case STORE:
        memory.set(fields.B, accumulator);
        break;
      case ABS:
        throw new Error(`Смещение ${offset}: ABS выполняется на этапе 4`);
    }
    offset = nextOffset;
  }

  return memory;
}

/** Writes every address in the inclusive range as a JSON object entry. */
function writeDump(path, memory, start, end) {
  const file = openSync(path, 'w');
  try {
    writeFileSync(file, '{\n');
    let rows = [];
    for (let address = start; address <= end; address += 1) {
      const value = memory.get(address) ?? ZERO_CELL;
      const comma = address === end ? '' : ',';
      rows.push(`  "${address}": ${value}${comma}\n`);
      if (rows.length === DUMP_BLOCK_SIZE) {
        writeFileSync(file, rows.join(''));
        rows = [];
      }
    }
    writeFileSync(file, rows.join('') + '}\n');
  } finally {
    closeSync(file);
  }
}

module.exports = { executeProgram, writeDump };
