import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

function readKeys(lang, fileName) {
  const filePath = path.resolve(process.cwd(), 'messages', lang, fileName);
  return Object.keys(JSON.parse(fs.readFileSync(filePath, 'utf8'))).sort();
}

describe('messages/* key parity', () => {
  for (const fileName of ['advice.json', 'screens.json', 'chat.json']) {
    it(`${fileName} has identical keys in en, hi, and gu`, () => {
      const enKeys = readKeys('en', fileName);
      expect(readKeys('hi', fileName)).toEqual(enKeys);
      expect(readKeys('gu', fileName)).toEqual(enKeys);
    });
  }
});
