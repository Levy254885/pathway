import "./globals.css";
import { Montserrat } from "next/font/google";
const body = Montserrat({ subsets: ["latin"], variable: "--font-body", display: "swap" });
export const metadata = { title: "Pathway: scholarships, KCSE revision and skills for Kenyan students", description: "Checked scholarships and programmes, KCSE revision resources and practical skills for Kenyan high school students. KES 100, paid once." };
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={body.variable}>
      <body>
        <header className="top"><div className="wrap">
          <a href="/" className="brand"><i aria-hidden="true" />Pathway</a>
          <nav><a className="nl" href="/#how">How it works</a><a className="nl" href="/opportunities">Opportunities</a><a className="nl" href="/#faq">FAQ</a><a href="/login">Log in</a><a className="btn p" href="/register">Join</a></nav>
        </div></header>
        <main>{children}</main>
        <footer className="foot"><div className="wrap">
          <p>Launch-stage platform. Referral rewards are small, optional and not an income opportunity.</p>
          <p style={{ marginTop: 8 }}><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/safety">Student safety</a></p>
        </div></footer>
      </body>
    </html>
  );
}
