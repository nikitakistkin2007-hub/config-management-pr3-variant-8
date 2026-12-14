'use strict';

const { OPCODE_BITS, byOpcode, maxUnsigned } = require('./instructions');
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

/** Decodes the instruction at the given byte offset and advances the offset. */
function decodeInstruction(bytes, offset) {
  const opcode = bytes[offset] % OPERAND_SHIFT;
  const spec = byOpcode.get(opcode);
  if (!spec) throw new Error(`Смещение ${offset}: неизвестный код ${opcode}`);

  const nextOffset = offset + spec.bytes;
  if (nextOffset > bytes.length) {
    throw new Error(`Смещение ${offset}: неполная команда ${spec.name}`);
  }
  const word = bytes.readUIntLE(offset, spec.bytes);
  const operand = Math.floor(word / OPERAND_SHIFT);
  if (operand > maxUnsigned(spec.operandBits)) {
    throw new Error(`Смещение ${offset}: ненулевые резервные биты`);
  }

  const fields = { A: opcode };
  if (spec.operandBits) fields.B = operand;
  return { fields, nextOffset };
}

/** Formats bytes as uppercase hexadecimal literals. */
function formatBytes(bytes) {
  return Array.from(bytes, (byte) => {
    return '0x' + byte.toString(16).toUpperCase().padStart(2, '0');
  }).join(', ');
}

module.exports = { decodeInstruction, encodeProgram, formatBytes };
