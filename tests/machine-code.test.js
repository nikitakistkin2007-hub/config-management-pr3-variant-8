'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { parseProgram } = require('../src/assembler');
const { encodeProgram, formatBytes } = require('../src/machine-code');

test('двоичный код совпадает со всеми четырьмя эталонами', () => {
  const path = join(__dirname, 'fixtures', 'spec.asm');
  const expected = [
    0xA6, 0x39, 0x00, 0x00, 0x00,
    0x43, 0x38, 0x00, 0x00,
    0xDD, 0x11, 0x00, 0x00,
    0x05,
  ];
  const bytes = encodeProgram(parseProgram(readFileSync(path, 'utf8')));
  assert.deepEqual(bytes, Buffer.from(expected));
  assert.match(formatBytes(bytes), /^0xA6, 0x39, .*0x05$/);
});

test('старшие биты 30-битной константы и 25-битного адреса', () => {
  const instructions = parseProgram('LOADI 0x3FFFFFFF\nSTORE 0x1FFFFFF');
  assert.deepEqual(encodeProgram(instructions), Buffer.from([
    0xF6, 0xFF, 0xFF, 0xFF, 0x03,
    0xFD, 0xFF, 0xFF, 0x1F,
  ]));
});
