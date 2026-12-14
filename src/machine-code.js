'use strict';

const { OPCODE_BITS, byOpcode } = require('./instructions');
const OPERAND_SHIFT = 2 ** OPCODE_BITS;

/** Packs the fields of one instruction into its little-endian bytes. */
function encodeInstruction(fields) {
  const spec = byOpcode.get(fields.A);
  const word = fields.A + (fields.B ?? 0) * OPERAND_SHIFT;
  const bytes = Buffer.alloc(spec.bytes);
  bytes.writeUIntLE(word, 0, spec.bytes);
  return bytes;
}

/** Serializes instruction fields into the binary instruction stream. */
function encodeProgram(instructions) {
  return Buffer.concat(instructions.map(encodeInstruction));
}

/** Formats bytes as uppercase hexadecimal literals. */
function formatBytes(bytes) {
  return Array.from(bytes, (byte) => {
    return '0x' + byte.toString(16).toUpperCase().padStart(2, '0');
  }).join(', ');
}

module.exports = { encodeProgram, formatBytes };
