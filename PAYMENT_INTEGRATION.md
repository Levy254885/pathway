# Payments
Flow: server creates Payment (KES 10000 minor units, server-set) -> Paystack checkout -> webhook and return page both call settleByReference ->
server re-verifies with Paystack -> one DB transaction activates membership and creates a PENDING reward. Browser redirects never activate.
Unverified: Paystack endpoints/fields against current docs, Kenyan channels enabled on the merchant account, fee amounts, settlement timing.
Wallets, deposits, transfers and payouts are NOT implemented; `PAYOUTS_ENABLED=false`.
