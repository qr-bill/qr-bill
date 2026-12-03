/**
 * Types of the issuer and the recipient of an invoice: as given, and normalized by the validation.
 *
 * @module
 */

import type { Address } from '@qr-bill/core';

/**
 * The issuer of the invoice. Unless the payment part names another creditor ({@link InvoicePayment}), the issuer
 * receives the payment: its name and address are then also the creditor of the payment part. They follow the rules
 * of the QR-bill (structured address, character set) in any case.
 */
export interface InvoiceIssuer extends Omit<Address, 'postalCode'> {
  /**
   * Postal code, without country prefix, max. 16 characters. Required when the issuer is the creditor of the payment
   * part, as the QR-bill requires; otherwise optional, for a country without postal codes.
   */
  readonly postalCode?: string | undefined;
  /**
   * The logo, as the bytes of a PNG or JPEG file, max. 2 MB. It is fitted in a box of 50 × 18 mm and embedded as it
   * is: about 591 × 213 pixels (300 dpi) is the best size, a larger image only makes the PDF heavier.
   */
  readonly logo?: Uint8Array | undefined;
  /** Up to 2 lines printed under the name on the invoice only, e.g. a department; max. 70 characters each. */
  readonly extraLines?: readonly string[] | undefined;
  /** Up to 2 phone numbers, as they should be printed; max. 30 characters each. */
  readonly phones?: readonly string[] | undefined;
  /** E-mail address, max. 70 characters. */
  readonly email?: string | undefined;
  /** A free line for another contact, e.g. a website; max. 70 characters. */
  readonly contact?: string | undefined;
  /** The Swiss business identification number (UID), e.g. `CHE-123.456.788`; its check digit is verified. */
  readonly uid?: string | undefined;
  /** Whether the issuer is registered for VAT: the UID is then printed as its VAT number (`CHE-123.456.788 TVA`). */
  readonly vatRegistered?: boolean | undefined;
}

/**
 * The recipient of the invoice, who pays. When the invoice has a payment part, its name and address are also the
 * debtor of the payment part. They follow the rules of the QR-bill (structured address, character set) in any case.
 */
export interface InvoiceRecipient extends Omit<Address, 'postalCode'> {
  /**
   * Postal code, without country prefix, max. 16 characters. Required when the invoice has a payment part, as the
   * QR-bill requires; otherwise optional, for a country without postal codes.
   */
  readonly postalCode?: string | undefined;
  /** A line above the name, e.g. "Madame"; max. 35 characters. */
  readonly salutation?: string | undefined;
  /** Up to 2 lines under the name on the invoice only, e.g. a department or "c/o"; max. 70 characters each. */
  readonly extraLines?: readonly string[] | undefined;
}

/** A logo, with its format recognized from its first bytes. */
export interface InvoiceLogo {
  /** The format of the file. */
  readonly format: 'png' | 'jpeg';
  /** The bytes of the file. */
  readonly bytes: Uint8Array;
}

/** The issuer of a valid invoice, normalized. */
export interface InvoiceIssuerData extends Omit<Address, 'postalCode'> {
  /** Postal code, absent when it was not required nor given. */
  readonly postalCode?: string;
  /** The logo. */
  readonly logo?: InvoiceLogo;
  /** Lines under the name. */
  readonly extraLines: readonly string[];
  /** Phone numbers. */
  readonly phones: readonly string[];
  /** E-mail address. */
  readonly email?: string;
  /** Free contact line. */
  readonly contact?: string;
  /** UID, formatted as `CHE-123.456.788`. */
  readonly uid?: string;
  /** Whether the issuer is registered for VAT. */
  readonly vatRegistered: boolean;
}

/** The recipient of a valid invoice, normalized. */
export interface InvoiceRecipientData extends Omit<Address, 'postalCode'> {
  /** Postal code, absent when it was not required nor given. */
  readonly postalCode?: string;
  /** Line above the name. */
  readonly salutation?: string;
  /** Lines under the name. */
  readonly extraLines: readonly string[];
}
