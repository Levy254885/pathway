export const CERT_DISCLAIMER = "Platform completion certificate. This is not an accredited qualification.";
export interface Lesson { id: string; order: number; required: boolean }
export const progress = (lessons: Lesson[], done: Set<string>) => { const req = lessons.filter((l) => l.required);
  return req.length ? Math.round((req.filter((l) => done.has(l.id)).length / req.length) * 100) : 0; };
export const nextLesson = (lessons: Lesson[], done: Set<string>) => [...lessons].sort((a, b) => a.order - b.order).find((l) => !done.has(l.id)) ?? null;
export function canIssueCertificate(lessons: Lesson[], done: Set<string>, quizScore: number | null, passMark = 70) {
  if (progress(lessons, done) < 100) return { ok: false, error: "required lessons incomplete" };
  if (quizScore === null || quizScore < passMark) return { ok: false, error: "assessment not passed" };
  return { ok: true, disclaimer: CERT_DISCLAIMER };
}
