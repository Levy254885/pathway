"use client";
import { useState } from "react";
export default function Register() {
  const [age, setAge] = useState("ADULT"); const [msg, setMsg] = useState(""); const [errs, setErrs] = useState<Record<string, string>>({});
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); setMsg(""); setErrs({});
    const r = await fetch("/api/v1/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      email: f.get("email"), password: f.get("password"), fullName: f.get("fullName"), ageBand: f.get("ageBand"), guardianEmail: f.get("guardianEmail") || undefined, acceptTerms: f.get("terms") === "on" }) });
    if (r.ok) setMsg(age === "ADULT" ? "Account created. You can log in." : "Account created. We emailed your parent or guardian to approve it.");
    else if (r.status === 422) setErrs((await r.json()).fields); else setMsg("Something went wrong. Try again.");
  }
  return (<form onSubmit={submit} style={{ maxWidth: 440 }} noValidate><h1>Join Pathway</h1>
    <label htmlFor="fullName">Full name</label><input id="fullName" name="fullName" autoComplete="name" required />{errs.fullName && <p className="err">{errs.fullName}</p>}
    <label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required />{errs.email && <p className="err">{errs.email}</p>}
    <label htmlFor="password">Password (10+ characters)</label><input id="password" name="password" type="password" autoComplete="new-password" required />{errs.password && <p className="err">{errs.password}</p>}
    <label htmlFor="ageBand">Age range</label><select id="ageBand" name="ageBand" value={age} onChange={(e) => setAge(e.target.value)}><option value="ADULT">18 or over</option><option value="AGE_13_17">13 to 17</option><option value="UNDER_13">Under 13</option></select>
    {age !== "ADULT" && (<><label htmlFor="guardianEmail">Parent or guardian email</label><input id="guardianEmail" name="guardianEmail" type="email" required />{errs.guardianEmail && <p className="err">{errs.guardianEmail}</p>}
      <p>We will email them a link. Membership and payment stay locked until they approve.</p></>)}
    <p><label><input type="checkbox" name="terms" style={{ width: "auto", minHeight: 0 }} /> I accept the <a href="/terms">terms</a> and <a href="/privacy">privacy notice</a>.</label></p>{errs.acceptTerms && <p className="err">{errs.acceptTerms}</p>}
    <button className="btn p" type="submit">Create account</button><p role="status">{msg}</p></form>);
}
