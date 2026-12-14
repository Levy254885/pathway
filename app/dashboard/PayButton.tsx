"use client";
import { useState } from "react";
export default function PayButton() {
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function go() { setBusy(true); setErr(""); const r = await fetch("/api/v1/payments/initiate", { method: "POST" });
    if (r.ok) { location.href = (await r.json()).url; return; }
    setErr(({ GUARDIAN_CONSENT_REQUIRED: "Your parent or guardian must approve first.", ALREADY_MEMBER: "You are already a member." } as Record<string, string>)[(await r.json()).error] ?? "Could not start payment."); setBusy(false); }
  return (<><button className="btn p" onClick={go} disabled={busy}>{busy ? "Starting..." : "Activate membership: KES 100"}</button><p role="alert" className="err">{err}</p></>);
}
