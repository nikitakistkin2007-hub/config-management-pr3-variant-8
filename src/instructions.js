'use strict';

const OPCODE_BITS = 4;
const ADDRESS_BITS = 25;

const instructions = [
  { name: 'LOADI', opcode: 6, operandBits: 30, bytes: 5 },
  { name: 'LOAD', opcode: 3, operandBits: ADDRESS_BITS, bytes: 4 },
  { name: 'STORE', opcode: 13, operandBits: ADDRESS_BITS, bytes: 4 },
  { name: 'ABS', opcode: 5, operandBits: 0, bytes: 1 },
];

const byName = new Map(instructions.map((item) => [item.name, item]));
const byOpcode = new Map(instructions.map((item) => [item.opcode, item]));

/** Returns the largest unsigned integer representable in the given field. */
function maxUnsigned(bits) {
  return 2 ** bits - 1;
}

module.exports = {
  ADDRESS_BITS, OPCODE_BITS, byName, byOpcode, maxUnsigned,
};
