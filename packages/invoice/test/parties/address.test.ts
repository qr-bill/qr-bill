import type { Language } from '@qr-bill/core';
import { describe, expect, it } from 'vitest';
import { countryName, streetLine, townLine } from '../../src/parties/address.js';
import { ISSUER } from '../fixtures.js';

describe('streetLine', () => {
  it('joins the street and the building number', () => {
    expect(streetLine(ISSUER)).toBe('Musterstrasse 123');
    expect(streetLine({ ...ISSUER, buildingNumber: undefined })).toBe('Musterstrasse');
    expect(streetLine({ ...ISSUER, street: undefined })).toBe('123');
  });

  it('gives nothing without street nor number', () => {
    expect(streetLine({ ...ISSUER, street: undefined, buildingNumber: undefined })).toBeUndefined();
  });
});

describe('townLine', () => {
  it('joins the postal code and the town', () => {
    expect(townLine(ISSUER)).toBe('8000 Seldwyla');
  });

  it('gives the town alone without postal code', () => {
    expect(townLine({ town: 'Central' })).toBe('Central');
  });
});

describe('countryName', () => {
  it.each<[Language, string, string]>([
    ['de', 'Deutschland', 'Schweiz'],
    ['fr', 'Allemagne', 'Suisse'],
    ['it', 'Germania', 'Svizzera'],
    ['en', 'Germany', 'Switzerland'],
    ['rm', 'Germania', 'Svizra'],
  ])('names the countries in %s', (language, germany, switzerland) => {
    expect(countryName('DE', language)).toBe(germany);
    expect(countryName('CH', language)).toBe(switzerland);
  });

  it.each<[Language, string, string]>([
    ['de', 'Hongkong', 'Macau'],
    ['fr', 'Hong Kong', 'Macao'],
    ['it', 'Hong Kong', 'Macao'],
    ['en', 'Hong Kong', 'Macao'],
    ['rm', 'Hongkong', 'Macao'],
  ])('names Hong Kong and Macao in %s as on a letter, without their status', (language, hongKong, macao) => {
    expect(countryName('HK', language)).toBe(hongKong);
    expect(countryName('MO', language)).toBe(macao);
  });

  it('keeps the long name of the other countries, whose short name is often an abbreviation', () => {
    expect(countryName('US', 'fr')).toBe('États-Unis');
    expect(countryName('GB', 'de')).toBe('Vereinigtes Königreich');
  });
});
