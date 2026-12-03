# @qr-bill/invoice

## 0.2.0

### Minor Changes

- 5ff05ce: `payment.creditor` names a holder of the account other than the issuer, e.g. the owner of the company or a factoring company: the payment part and the receipt print it, while the invoice stays the issuer's.
- 5ff05ce: A postal code is required only from an address printed on the payment part: the issuer when it is the creditor, the recipient when the invoice has a payment part, so that an issuer in a country without postal codes can invoice. `InvoiceIssuer`, `InvoiceRecipient` and their data types have an optional `postalCode`: TypeScript code that reads it must handle its absence, and an `InvoiceIssuer` is no longer an `Address` of `@qr-bill/core`.
- 5ff05ce: Hong Kong and Macao are printed with the name written on a letter: "Hong Kong", no longer "R.A.S. chinoise de Hong Kong".

## 0.1.1

### Patch Changes

- 7babd5c: The README shows the badges of the other packages: CI, npm version, coverage and license.
- Updated dependencies [7babd5c]
  - @qr-bill/core@0.1.2

## 0.1.0

### Minor Changes

- 26f7e6a: First release: `createInvoicePDF` writes a Swiss A4 invoice with its QR-bill from your data, in five languages and three themes; `validateInvoice`, `computeInvoiceTotals`, `validateUID`, `INVOICE_LIMITS` and `INVOICE_THEMES` serve forms.

### Patch Changes

- Updated dependencies [2e9213a]
- Updated dependencies [cd6724c]
- Updated dependencies [e378d1d]
  - @qr-bill/pdfkit@0.2.0
  - @qr-bill/core@0.1.1
