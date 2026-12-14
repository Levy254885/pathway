export interface Member { id: string; ageBand: "UNDER_13" | "AGE_13_17" | "ADULT"; isStaff: boolean; blocked: string[] }
// Hard rule: no private messaging between adults and minors at all. Minors only interact inside moderated groups.
export function canDirectMessage(from: Member, to: Member): boolean {
  const minor = (m: Member) => m.ageBand !== "ADULT";
  if (minor(from) !== minor(to)) return false;
  if (to.blocked.includes(from.id) || from.blocked.includes(to.id)) return false;
  return !minor(from); // both adults here; minors get no DMs in v1
}
const ALLOWED_HOSTS = ["pathway.example"]; // set from config
export function screenPost(text: string): { action: "publish" | "hold"; reasons: string[] } {
  const reasons: string[] = [];
  if (/(\+?254|0)[\s-]?[17]\d{2}[\s-]?\d{3}[\s-]?\d{3}/.test(text) || /\b\d{9,}\b/.test(text)) reasons.push("phone_number");
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(text)) reasons.push("email_address");
  for (const m of text.matchAll(/(?:https?:\/\/|www\.)([^\s/]+)/gi)) if (!ALLOWED_HOSTS.includes(m[1].toLowerCase())) reasons.push("external_link");
  if (/(whatsapp|telegram|dm me|inbox me|send money|mpesa|m-pesa)/i.test(text)) reasons.push("solicitation_or_off_platform_contact");
  return { action: reasons.length ? "hold" : "publish", reasons: [...new Set(reasons)] };
}
