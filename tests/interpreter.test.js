'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { parseProgram } = require('../src/assembler');
const { executeProgram } = require('../src/interpreter');
const { encodeProgram } = require('../src/machine-code');

test('CLI копирует массив, сохраняя исходные ячейки, и пишет JSON', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'variant-8-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const cli = join(__dirname, '..', 'src', 'cli.js');
  const source = join(__dirname, 'fixtures', 'copy-array.asm');
  const binary = join(directory, 'copy.bin');
  const dump = join(directory, 'dump.json');

  const result = execFileSync(process.execPath, [
    cli, 'assemble', source, binary,
  ], { encoding: 'utf8' });
  assert.match(result, /Ассемблировано команд: 16/);
  execFileSync(process.execPath, [cli, 'run', binary, dump, '99', '204']);
  const memory = JSON.parse(readFileSync(dump, 'utf8'));
  assert.equal(Object.keys(memory).length, 106);
  assert.equal(memory[99], 0);
  assert.equal(memory[204], 0);
  assert.deepEqual([100, 101, 102, 103].map((key) => memory[key]), [
    17, 922, 0, 65536,
  ]);
  assert.deepEqual([200, 201, 202, 203].map((key) => memory[key]), [
    17, 922, 0, 65536,
  ]);
});

test('чтение неназначенной ячейки и работа на верхней границе памяти', () => {
  const source = 'LOADI 123\nLOAD 1\nSTORE 0x1FFFFFF';
  const bytes = encodeProgram(parseProgram(source));
  assert.equal(executeProgram(bytes).get(0x1FFFFFF), 0);
});

test('повреждённые инструкции и ABS дают диагностическое сообщение', () => {
  assert.throws(() => executeProgram(Buffer.from([0x00])), /неизвестный код/);
  assert.throws(() => executeProgram(Buffer.from([0x06])), /неполная/);
  assert.throws(() => executeProgram(Buffer.from([0x13, 0, 0, 0x20])),
    /резервные биты/);
  assert.throws(() => executeProgram(Buffer.from([0x05])), /этапе 4/);
});
