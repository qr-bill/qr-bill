/**
 * Validation of the issuer, the recipient and the creditor of the payment part when it is not the issuer. Their names
 * and structured addresses are checked with the validators of the QR-bill, since they are, or may be, printed on the
 * payment part. A postal code is required only from an address printed there, as the QR-bill requires: the body of
 * the invoice also serves countries without postal codes.
 *
 * @module
 */

import {
  type Address,
  type IssuePath,
  type TextStatus,
  validateBuildingNumber,
  validateCountry,
  validateName,
  validatePostalCode,
  validateStreet,
  validateTown,
} from '@qr-bill/core';
import {
  type IssueList,
  isAbsent,
  readBoolean,
  readLine,
  readLines,
  readRecord,
  readString,
} from '../fields/fields.js';
import { INVOICE_LIMITS } from '../invoice/limits.js';
import { formatUID } from '../uid/uid.js';
import { validateUID } from '../uid/uid.validator.js';
import type { InvoiceIssuerData, InvoiceLogo, InvoiceRecipientData } from './parties.types.js';

/** An address whose postal code is required only when it is printed on the payment part. */
type PartyAddress = Omit<Address, 'postalCode'> & { postalCode?: string };

/** A field of an address, checked by the validator of the QR-bill; `required` explains a missing value. */
function readAddressField(
  value: unknown,
  path: IssuePath,
  validate: (text: string) => TextStatus,
  max: number,
  issues: IssueList,
  required = 'Required',
): string | undefined {
  if (!isAbsent(value) && typeof value !== 'string') {
    issues.add('invalid_type', path, `Expected a string, received ${typeof value}`);
    return undefined;
  }
  const text = (value ?? '').normalize('NFC').trim();
  const status = validate(text);
  if (status === 'valid') return text === '' ? undefined : text;
  const messages = {
    required,
    invalid_characters: 'Characters not allowed on the payment part of a QR-bill',
    too_long: `At most ${max} characters, received ${[...text].length}`,
  };
  issues.add(status, path, messages[status]);
  return undefined;
}

/**
 * The structured address of the issuer, the recipient or the creditor, with the rules of the QR-bill. Its postal code
 * is required when `postalCode` says why: the address is printed on the payment part (IG v2.4, chapter 4.2.2).
 */
function readAddress(
  value: Record<string, unknown>,
  path: IssuePath,
  postalCode: { readonly required: string } | undefined,
  issues: IssueList,
): PartyAddress | undefined {
  const L = INVOICE_LIMITS.recipient;
  const name = readAddressField(value['name'], [...path, 'name'], validateName, L.name, issues);
  const street = readAddressField(value['street'], [...path, 'street'], validateStreet, L.street, issues);
  const buildingNumber = readAddressField(
    value['buildingNumber'],
    [...path, 'buildingNumber'],
    validateBuildingNumber,
    L.buildingNumber,
    issues,
  );
  const postal = readAddressField(
    value['postalCode'],
    [...path, 'postalCode'],
    postalCode === undefined ? (text) => (text === '' ? 'valid' : validatePostalCode(text)) : validatePostalCode,
    L.postalCode,
    issues,
    postalCode?.required,
  );
  const town = readAddressField(value['town'], [...path, 'town'], validateTown, L.town, issues);
  const country = readCountry(value['country'], [...path, 'country'], issues);
  if (name === undefined || town === undefined || country === undefined) return undefined;
  if (postalCode !== undefined && postal === undefined) return undefined;
  return {
    name,
    ...(street !== undefined && { street }),
    ...(buildingNumber !== undefined && { buildingNumber }),
    ...(postal !== undefined && { postalCode: postal }),
    town,
    country,
  };
}

function readCountry(value: unknown, path: IssuePath, issues: IssueList): string | undefined {
  if (!isAbsent(value) && typeof value !== 'string') {
    issues.add('invalid_type', path, `Expected a string, received ${typeof value}`);
    return undefined;
  }
  const text = value ?? '';
  const status = validateCountry(text);
  if (status === 'valid') return text.trim().toUpperCase();
  issues.add(status, path, status === 'required' ? 'Required' : 'Expected a two-letter ISO 3166-1 country code');
  return undefined;
}

/**
 * Reads the issuer: its name and address with the rules of the QR-bill, its logo, its contacts and its UID.
 *
 * @param value - The issuer, as given.
 * @param creditor - Whether the issuer is the creditor of the payment part: its postal code is then required.
 * @param issues - Where problems are reported.
 * @returns The issuer, normalized, or `undefined` when its name or address is invalid.
 */
export function readIssuer(value: unknown, creditor: boolean, issues: IssueList): InvoiceIssuerData | undefined {
  const record = readRecord(value, ['issuer'], issues);
  if (record === undefined) return undefined;
  const L = INVOICE_LIMITS.issuer;
  const postalCode = creditor ? { required: 'Required: the issuer is the creditor of the payment part' } : undefined;
  const address = readAddress(record, ['issuer'], postalCode, issues);
  const logo = readLogo(record['logo'], issues);
  const extraLines = readLines(record['extraLines'], ['issuer', 'extraLines'], L.extraLines, L.extraLine, issues);
  const phones = readLines(record['phones'], ['issuer', 'phones'], L.phones, L.phone, issues);
  const email = readEmail(record['email'], issues);
  const contact = readLine(record['contact'], ['issuer', 'contact'], L.contact, issues);
  const uid = readUID(record['uid'], issues);
  const vatRegistered = readBoolean(record['vatRegistered'], ['issuer', 'vatRegistered'], issues);
  if (address === undefined) return undefined;
  return {
    ...address,
    ...(logo !== undefined && { logo }),
    extraLines,
    phones,
    ...(email !== undefined && { email }),
    ...(contact !== undefined && { contact }),
    ...(uid !== undefined && { uid }),
    vatRegistered: vatRegistered ?? false,
  };
}

/**
 * Reads the recipient: its name and address with the rules of the QR-bill, its salutation and its extra lines.
 *
 * @param value - The recipient, as given.
 * @param debtor - Whether the recipient is the debtor of a payment part: its postal code is then required.
 * @param issues - Where problems are reported.
 * @returns The recipient, normalized, or `undefined` when its name or address is invalid.
 */
export function readRecipient(value: unknown, debtor: boolean, issues: IssueList): InvoiceRecipientData | undefined {
  const record = readRecord(value, ['recipient'], issues);
  if (record === undefined) return undefined;
  const L = INVOICE_LIMITS.recipient;
  const salutation = readLine(record['salutation'], ['recipient', 'salutation'], L.salutation, issues);
  const postalCode = debtor ? { required: 'Required: the recipient is the debtor of the payment part' } : undefined;
  const address = readAddress(record, ['recipient'], postalCode, issues);
  const extraLines = readLines(record['extraLines'], ['recipient', 'extraLines'], L.extraLines, L.extraLine, issues);
  if (address === undefined) return undefined;
  return { ...(salutation !== undefined && { salutation }), ...address, extraLines };
}

/**
 * Reads the creditor named by the payment part, an account holder other than the issuer: its name and address, all
 * printed on the payment part, with the rules of the QR-bill.
 *
 * @param value - The creditor, as given.
 * @param issues - Where problems are reported, under `['payment', 'creditor']`.
 * @returns The creditor, normalized, or `undefined` when it is invalid.
 */
export function readCreditor(value: unknown, issues: IssueList): Address | undefined {
  const path = ['payment', 'creditor'];
  const record = readRecord(value, path, issues);
  if (record === undefined) return undefined;
  const address = readAddress(record, path, { required: 'Required' }, issues);
  // The postal code is required, so present in a valid address: the check only tells the type so.
  return address?.postalCode === undefined ? undefined : { ...address, postalCode: address.postalCode };
}

/** The first bytes of a PNG file. */
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

/** The first bytes of a JPEG file. */
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff] as const;

/** A logo: the bytes of a PNG or JPEG file, recognized from their first bytes. */
function readLogo(value: unknown, issues: IssueList): InvoiceLogo | undefined {
  if (isAbsent(value)) return undefined;
  const path = ['issuer', 'logo'];
  if (!(value instanceof Uint8Array)) {
    issues.add('invalid_type', path, 'Expected the bytes of a PNG or JPEG file (a Uint8Array or a Buffer)');
    return undefined;
  }
  if (value.length > INVOICE_LIMITS.logoBytes) {
    issues.add('logo_too_large', path, `At most ${INVOICE_LIMITS.logoBytes} bytes, received ${value.length}`);
    return undefined;
  }
  const starts = (signature: readonly number[]): boolean => signature.every((byte, index) => value[index] === byte);
  const format = starts(PNG_SIGNATURE) ? 'png' : starts(JPEG_SIGNATURE) ? 'jpeg' : undefined;
  if (format === undefined) {
    issues.add('unsupported_logo', path, 'Expected a PNG or JPEG file');
    return undefined;
  }
  return { format, bytes: value };
}

function readEmail(value: unknown, issues: IssueList): string | undefined {
  const path = ['issuer', 'email'];
  const email = readLine(value, path, INVOICE_LIMITS.issuer.email, issues);
  if (email === undefined || /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) return email;
  issues.add('invalid_email', path, `Expected an e-mail address, received ${JSON.stringify(email)}`);
  return undefined;
}

function readUID(value: unknown, issues: IssueList): string | undefined {
  const path = ['issuer', 'uid'];
  const text = readString(value, path, issues);
  if (text === undefined) return undefined;
  if (validateUID(text) === 'valid') return formatUID(text);
  issues.add('invalid_uid', path, `Expected a UID such as "CHE-123.456.788" with its check digit`);
  return undefined;
}
