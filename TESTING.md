# Testing
Run: `node --experimental-strip-types --test tests/*.test.ts` (55 passing at time of writing).
Covered: pure business rules and service logic with in-memory fakes. NOT covered: database, HTTP routes, Paystack, browsers, accessibility, mobile devices, load.
Needed before launch: integration tests against a real Postgres, Paystack test-mode run, Playwright journeys (student and admin), forged-callback and IDOR tests over HTTP, a load test sized for 100 paying members and 1,000 accounts, and an accessibility check.
