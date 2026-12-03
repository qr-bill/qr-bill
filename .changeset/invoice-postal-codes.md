---
'@qr-bill/invoice': minor
---

A postal code is required only from an address printed on the payment part: the issuer when it is the creditor, the recipient when the invoice has a payment part, so that an issuer in a country without postal codes can invoice. `InvoiceIssuer`, `InvoiceRecipient` and their data types have an optional `postalCode`: TypeScript code that reads it must handle its absence, and an `InvoiceIssuer` is no longer an `Address` of `@qr-bill/core`.
