# Security
Implemented in code (unit-tested unless noted): scrypt password hashing; hashed session/guardian/reset tokens; 5-attempt login throttle
(in-memory); non-enumerating login/register/reset; server-side RBAC with separation of duties; webhook HMAC-SHA512 verification and
replay protection; server-side Paystack verification of amount, currency and reference; hash-chained audit log; append-only audit table (SQL rules, untested).
Written but unverified: CSP/HSTS headers, origin checks, cookie flags, DB row locking.
Known gaps: no MFA for admins, no CSRF tokens beyond Origin+SameSite, in-memory throttle, CSP uses unsafe-inline, no file-upload scanning,
no dependency audit, no pen test. Report vulnerabilities to security@[YOUR DOMAIN].
