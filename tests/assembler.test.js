'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { formatFields, parseProgram } = require('../src/assembler');

test('поля инструкций совпадают со спецификацией', () => {
  const path = join(__dirname, 'fixtures', 'spec.asm');
  const fields = parseProgram(readFileSync(path, 'utf8'));
  assert.deepEqual(fields.map(formatFields), [
    'A=6, B=922', 'A=3, B=900', 'A=13, B=285', 'A=5',
  ]);
});

test('разбор шестнадцатеричного числа, пробелов и комментариев', () => {
  const fields = parseProgram('\r\n  loadI 0x3FF ; comment\r\n  ABS');
  assert.deepEqual(fields, [{ A: 6, B: 1023 }, { A: 5 }]);
});

test('неизвестная команда, лишний операнд и выход за ширину поля', () => {
  assert.throws(() => parseProgram('\nNOOP'), /Строка 2: неизвестная/);
  assert.throws(() => parseProgram('ABS 1'), /число операндов/);
  assert.throws(() => parseProgram('LOAD 33554432'), /33554431/);
  assert.throws(() => parseProgram('LOADI -1'), /1073741823/);
});
