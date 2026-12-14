import { test } from "node:test";
import assert from "node:assert/strict";
import { register, login, authenticate, logout, grantGuardianConsent, type Repo } from "../src/services/auth.ts";

function memRepo() {
  const users: any[] = [], sessions: any[] = [], guardians: any[] = [];
  const repo: Repo = {
    async findUserByEmail(e) { return users.find((u) => u.email === e) ?? null; },
    async createUser(d) { const id = "u" + (users.length + 1); users.push({ id, status: "REGISTERED", ...d });
      if (d.guardian) guardians.push({ id: "g" + id, userId: id, status: "PENDING", ...d.guardian }); return { id }; },
    async createSession(d) { sessions.push({ revokedAt: null, ...d }); },
    async findSession(h) { return sessions.find((s) => s.tokenHash === h) ?? null; },
    async revokeSession(h) { const s = sessions.find((x) => x.tokenHash === h); if (s) s.revokedAt = new Date(); },
    async findGuardianByTokenHash(h) { return guardians.find((g) => g.tokenHash === h) ?? null; },
    async grantGuardian(id) { guardians.find((g) => g.id === id).status = "GRANTED"; },
  };
  const sent: string[] = [];
  return { users, guardians, sent, deps: { repo, sendGuardianEmail: async (_: string, t: string) => { sent.push(t); } } };
}
const adult = { email: "A@x.com", password: "longenough123", fullName: "Ann Kim", ageBand: "ADULT" as const, acceptTerms: true };

test("register stores hash, never plaintext; lowercases email", async () => {
  const m = memRepo(); assert.ok((await register(m.deps, adult)).ok);
  assert.equal(m.users[0].email, "a@x.com"); assert.notEqual(m.users[0].passwordHash, adult.password);
});
test("duplicate email: same response, no second user", async () => {
  const m = memRepo(); await register(m.deps, adult); const r = await register(m.deps, adult);
  assert.ok(r.ok); assert.equal(m.users.length, 1);
});
test("login ok -> session valid -> logout revokes", async () => {
  const m = memRepo(); await register(m.deps, adult);
  const r: any = await login(m.deps, "a@x.com", adult.password, "1.1.1.1"); assert.ok(r.ok);
  assert.ok(await authenticate(m.deps, r.token)); await logout(m.deps, r.token);
  assert.equal(await authenticate(m.deps, r.token), null);
});
test("wrong password and unknown user give identical error", async () => {
  const m = memRepo(); await register(m.deps, adult);
  const a: any = await login(m.deps, "a@x.com", "nope-nope-123", "2.2.2.2");
  const b: any = await login(m.deps, "ghost@x.com", "nope-nope-123", "2.2.2.3");
  assert.equal(a.code, "INVALID_CREDENTIALS"); assert.equal(b.code, "INVALID_CREDENTIALS");
});
test("login throttled after 5 attempts", async () => {
  const m = memRepo(); await register(m.deps, adult); let last: any;
  for (let i = 0; i < 6; i++) last = await login(m.deps, "a@x.com", "bad-pass-1234", "3.3.3.3");
  assert.equal(last.code, "RATE_LIMITED");
});
test("suspended user cannot log in", async () => {
  const m = memRepo(); await register(m.deps, adult); m.users[0].status = "SUSPENDED";
  assert.equal(((await login(m.deps, "a@x.com", adult.password, "4.4.4.4")) as any).code, "INVALID_CREDENTIALS");
});
test("guardian consent: emailed token grants once, stored only hashed", async () => {
  const m = memRepo();
  await register(m.deps, { ...adult, ageBand: "AGE_13_17", guardianEmail: "p@x.com" });
  const raw = m.sent[0]; assert.notEqual(m.guardians[0].tokenHash, raw);
  assert.ok((await grantGuardianConsent(m.deps, raw)).ok);
  assert.ok(!(await grantGuardianConsent(m.deps, raw)).ok); // replay rejected
  assert.ok(!(await grantGuardianConsent(m.deps, "forged")).ok);
});
test("expired guardian token rejected", async () => {
  const m = memRepo(); await register(m.deps, { ...adult, ageBand: "AGE_13_17", guardianEmail: "p@x.com" });
  const late = { ...m.deps, now: () => new Date(Date.now() + 8 * 86400_000) };
  assert.ok(!(await grantGuardianConsent(late, m.sent[0])).ok);
});
