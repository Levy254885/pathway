# API v1 (implemented)
POST /api/v1/auth/register | login | logout | guardian-consent. POST /api/v1/payments/initiate (session). POST /api/v1/payments/webhook (Paystack signature).
Errors are JSON `{ "error": CODE }`; validation errors add `fields`. Planned, not built: opportunities, resources, challenges, admin and reward endpoints.
