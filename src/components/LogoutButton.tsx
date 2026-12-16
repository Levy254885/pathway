"use client";
export default function LogoutButton() {
  async function out() { await fetch("/api/v1/auth/logout", { method: "POST" }); location.href = "/"; }
  return <button type="button" className="nav-i" onClick={out}>Log out</button>;
}
