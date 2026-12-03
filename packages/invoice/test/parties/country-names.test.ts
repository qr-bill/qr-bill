import { describe, expect, it } from 'vitest';
import { COUNTRY_NAMES } from '../../src/parties/country-names.js';

describe('COUNTRY_NAMES', () => {
  it('are the short names of the Unicode data, written out so that every runtime prints the same', () => {
    for (const [code, names] of Object.entries(COUNTRY_NAMES)) {
      for (const [language, name] of Object.entries(names ?? {})) {
        const short = new Intl.DisplayNames([language], { type: 'region', style: 'short' }).of(code);
        expect({ code, language, name: short }).toEqual({ code, language, name });
      }
    }
  });

  it('holds only exceptions: names that differ from the long name of the runtime', () => {
    for (const [code, names] of Object.entries(COUNTRY_NAMES)) {
      for (const [language, name] of Object.entries(names ?? {})) {
        expect(new Intl.DisplayNames([language], { type: 'region' }).of(code)).not.toBe(name);
      }
    }
  });
});
