/**
 * The names printed for the countries whose name in the data of the runtime does not suit an address. The other
 * countries take the name of the runtime (`Intl.DisplayNames`), in the language of the invoice.
 *
 * @module
 */

import type { Language } from '@qr-bill/core';

/**
 * The name of a country on an address, in each language, when the long name of the Unicode data does not suit it:
 * the long names of Hong Kong and Macao add their status ("R.A.S. chinoise de Hong Kong", "Hong Kong SAR China"),
 * which no letter writes. These are their short names in the Unicode data, written out so that every runtime prints
 * the same; a test checks that they still are.
 *
 * Only exceptions belong here: the short name of most other countries is an abbreviation ("É.-U." for the United
 * States in French), so the long name stays the rule.
 */
export const COUNTRY_NAMES: Readonly<Partial<Record<string, Readonly<Record<Language, string>>>>> = {
  HK: { de: 'Hongkong', fr: 'Hong Kong', it: 'Hong Kong', rm: 'Hongkong', en: 'Hong Kong' },
  MO: { de: 'Macau', fr: 'Macao', it: 'Macao', rm: 'Macao', en: 'Macao' },
};
