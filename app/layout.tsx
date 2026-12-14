import "./globals.css";
export const metadata = { title: "Pathway - opportunities, revision and skills for Kenyan students", description: "Checked scholarships and programmes, KCSE revision resources and practical skills for Kenyan high school students." };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><header className="top"><a href="/" className="brand">Pathway</a><nav><a href="/login">Log in</a><a className="btn p" href="/register">Join the platform</a></nav></header><main>{children}</main>
    <footer>Launch-stage platform. Referral rewards are small and not an income opportunity. <a href="/privacy">Privacy</a> <a href="/terms">Terms</a> <a href="/safety">Student safety</a></footer></body></html>);
}
