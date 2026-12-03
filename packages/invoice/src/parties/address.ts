/**
 * How the addresses are written on the invoice: the line of the street, the line of the town, and the name of the
 * country, printed when the issuer and the recipient are in different countries.
 *
 * @module
 */

import type { Address, Language } from '@qr-bill/core';
import { COUNTRY_NAMES } from './country-names.js';

/**
 * The name of a country in a language: the one of {@link COUNTRY_NAMES} for the few countries whose long name does
 * not suit an address (Hong Kong, Macao), otherwise the long name of the data of the JavaScript runtime
 * (`Intl.DisplayNames`); the code itself when the runtime does not know it.
 *
 * @param code - A two-letter ISO 3166-1 code, in upper case.
 * @param language - The language of the name.
 * @returns The name of the country.
 * @example
 * ```ts
 * countryName('DE', 'fr'); // 'Allemagne'
 * countryName('CH', 'rm'); // 'Svizra'
 * countryName('HK', 'fr'); // 'Hong Kong'
 * ```
 */
export function countryName(code: string, language: Language): string {
  const name = COUNTRY_NAMES[code]?.[language];
  if (name !== undefined) return name;
  // With the fallback "code", the name is never missing: String() only tells the type so.
  return String(new Intl.DisplayNames([language], { type: 'region', fallback: 'code' }).of(code));
}

/**
 * The line of the street and the building number, when there is one.
 *
 * @param address - An address.
 * @returns `"Musterstrasse 123"`, or `undefined` without street nor number.
 * @example
 * ```ts
 * streetLine({ name: 'A', street: 'Musterstrasse', buildingNumber: '123', postalCode: '8000', town: 'Seldwyla', country: 'CH' }); // 'Musterstrasse 123'
 * ```
 */
export function streetLine(address: Pick<Address, 'street' | 'buildingNumber'>): string | undefined {
  const line = [address.street, address.buildingNumber].filter((part) => part !== undefined).join(' ');
  return line === '' ? undefined : line;
}

/**
 * The line of the postal code and the town, or of the town alone in a country without postal codes.
 *
 * @param address - An address, whose postal code may be missing when it is not printed on the payment part.
 * @returns `"8000 Seldwyla"`, or `"Central"` without postal code.
 */
export function townLine(address: Pick<Address, 'town'> & { readonly postalCode?: string | undefined }): string {
  return address.postalCode === undefined ? address.town : `${address.postalCode} ${address.town}`;
}
