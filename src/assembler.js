'use strict';

const { byName, maxUnsigned } = require('./instructions');

const integerLiteral = /^(?:[0-9]+|0x[0-9a-f]+)$/i;

/** Parses an unsigned decimal or hexadecimal operand of the given width. */
function parseOperand(token, bits) {
  const value = Number(token);
  if (!integerLiteral.test(token) || value > maxUnsigned(bits)) {
    throw new Error(`ожидается целое число от 0 до ${maxUnsigned(bits)}`);
  }
  return value;
}

/** Translates a single source line to instruction fields, or skips it. */
function parseLine(text) {
  const statement = text.split(';', 1)[0].trim();
  if (!statement) return null;

  const [name, ...operands] = statement.split(/\s+/);
  const spec = byName.get(name.toUpperCase());
  if (!spec) throw new Error(`неизвестная команда «${name}»`);

  const operandCount = Number(Boolean(spec.operandBits));
  if (operands.length !== operandCount) {
    throw new Error(`${spec.name}: число операндов — ${operandCount}`);
  }
  const fields = { A: spec.opcode };
  if (operandCount) fields.B = parseOperand(operands[0], spec.operandBits);
  return fields;
}

/** Translates assembly text to an ordered array of instruction fields. */
function parseProgram(source) {
  return source.split(/\r?\n/).flatMap((line, index) => {
    try {
      return parseLine(line) ?? [];
    } catch (error) {
      throw new Error(`Строка ${index + 1}: ${error.message}`);
    }
  });
}

/** Formats fields for comparison with the examples from the specification. */
function formatFields(fields) {
  return Object.entries(fields).map(([field, value]) => {
    return `${field}=${value}`;
  }).join(', ');
}

module.exports = { formatFields, parseOperand, parseProgram };
