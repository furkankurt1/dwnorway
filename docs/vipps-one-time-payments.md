# Vipps one-time donations

The website offers one-time Vipps ePayment donations and the existing Recurring v3 agreement signup. Monthly card donations use Stripe. The temporary hard-coded capability gate that disabled both Vipps options was removed to restore the previously working signup flow. Creating a recurring agreement and its initial charge does not schedule future charges: no scheduler is present in this repository. Existing agreement/charge history was checked read-only; future collection requires separate operational verification and must not be claimed as verified by the checkout restoration.

## Payment lifecycle

1. `/api/vipps/initiate` validates a whole-NOK amount and locale, creates a signed reference binding the website and intended amount, then sends the donor to Vipps.
2. The donor approves in Vipps. Authorization reserves funds; it does not complete the donation.
3. Both `/api/vipps/callback` and the authenticated `AUTHORIZED` webhook call the same finalizer. It re-reads the payment from Vipps, validates the reference, NOK amount and aggregates, and captures the full amount with a deterministic idempotency key.
4. Repeated or concurrent calls reuse that key. Network failures are reconciled against provider state. Partial, cancelled, refunded, foreign or unapproved payments cannot produce a success confirmation.
5. Only verified full capture issues the short-lived signed confirmation cookie for `/donate/success`. Direct navigation to that page does not imply payment success.

The signed reference avoids requiring browser-local state for ownership. Vipps persists the payment and capture state. Webhooks finalize a payment even when the donor closes the browser; the return callback provides an additional reconciliation path.

## Configuration

Configure the existing Vipps API credentials, `NEXT_PUBLIC_VIPPS_ENABLED=true`, the canonical `NEXT_PUBLIC_SITE_URL`, and `VIPPS_WEBHOOK_SECRET` in the deployment environment. The public flag is evaluated at build time. Production initiation refuses to run without the webhook secret.

Register a merchant-scoped webhook for `epayments.payment.authorized.v1` at:

`https://www.dawahnorway.com/api/vipps/webhook`

Store its returned secret privately as `VIPPS_WEBHOOK_SECRET`; do not commit or log it. The handler verifies the exact body digest, HMAC, public host, merchant serial number, owned reference and expected amount. Signed delayed retries remain valid; provider state and idempotency prevent repeat collection. Transient failures return 503 so Vipps retries. Check delivery failures in the merchant portal: retries are finite and prolonged endpoint failures may cause Vipps to remove the registration.

## Validation

Run the Node tests under `src/lib/*vipps*.test.mjs`, donation amount and confirmation tests, TypeScript, ESLint and the OpenNext production build. Check EN and NO donation metadata and the mobile method/amount views. A checkout redirect verifies initiation, not donor approval, capture or settlement; those need an authorized payment and provider evidence.

Official references:

- [Capture](https://developer.vippsmobilepay.com/docs/APIs/epayment-api/api-guide/operations/capture/)
- [Payment webhooks](https://developer.vippsmobilepay.com/docs/APIs/epayment-api/api-guide/webhooks/)
- [Webhook authentication](https://developer.vippsmobilepay.com/docs/APIs/webhooks-api/request-authentication/)
- [Delivery retries](https://developer.vippsmobilepay.com/docs/APIs/webhooks-api/api-guide/)
- [Hosted Donations links](https://developer.vippsmobilepay.com/docs/APIs/donations-api/donation-links-and-qr/): an alternative supporting monthly gifts, only when the organisation has a verified Donations-product link.
