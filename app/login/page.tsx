"use client";
import { useState } from "react";
export default function Login() {
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    const r = await fetch("/api/v1/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.get("email"), password: f.get("password") }) });
    if (r.ok) location.href = "/dashboard"; else setMsg(r.status === 429 ? "Too many attempts. Try again in 15 minutes." : "Email or password is incorrect.");
  }
  return (<form onSubmit={submit} style={{ maxWidth: 440 }}><h1>Log in</h1><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required />
    <label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required />
    <p><button className="btn p" type="submit">Log in</button></p><p role="alert" className="err">{msg}</p></form>);
}
