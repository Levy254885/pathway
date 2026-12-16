export default function Home() {
  return (
<div className="home">
<section className="hero"><div className="wrap hero-grid"><div>
<h1>Stop missing scholarships. Start finding them.</h1>
<p className="lead">Pathway is for Kenyan high school students: checked scholarships and programmes, KCSE revision resources and practical digital skills, in one place and matched to your age and level.</p>
<div className="cta-row"><a className="btn p" href="/register">Join for KES 100</a><a className="btn s" href="#how">See how it works</a></div>
<p className="fine">Pay once, no subscription. Secure checkout with Paystack. Under 18? A parent or guardian approves your account first.</p></div>
<aside className="page" aria-label="How every listing is checked"><h2>Every listing passes four checks</h2><ol>
<li><b>Official source</b><span>We link the organiser’s own page, not a copy.</span></li>
<li><b>Reviewed by a person</b><span>A reviewer who didn’t write the listing checks it and records the date.</span></li>
<li><b>Matched to you</b><span>Age, level and country filters keep adult-only programmes away from school students.</span></li>
<li><b>Costs in plain sight</b><span>Fees and sponsored listings are labelled. Free official programmes are never paywalled.</span></li></ol></aside></div></section>
<section className="strip"><div className="wrap strip-grid"><img src="/images/students-laptop.jpg" width="720" height="457" loading="lazy" alt="Three students looking at a laptop together in a classroom" />
<div><h2>Good opportunities close on a date.</h2><p>Scholarships, competitions and programmes are scattered across notice boards, social posts and websites. Pathway keeps the checked ones in one place so you can plan before the deadline.</p></div></div></section>
<section className="sec" id="inside"><div className="wrap"><h2 className="sec-h">What’s inside</h2><p className="sec-p">You’re joining at launch. The Opportunity Radar is live, and the rest opens in stages.</p><div className="rows">
<article className="row"><h3>Opportunity Radar</h3><p>Browse scholarships, bursaries, competitions and programmes. Log in to see only what fits your age, level and country.</p><span className="chip live">Live</span></article>
<article className="row"><h3>Knowledge Vault</h3><p>KCSE revision notes, quizzes and study guides, published only with the owner’s permission.</p><span className="chip soon">Opening soon</span></article>
<article className="row"><h3>Skills Academy</h3><p>Coding, design, public speaking and money skills, with completion certificates.</p><span className="chip soon">Opening soon</span></article>
<article className="row"><h3>Innovation Arena</h3><p>Moderated challenges with published rules and judging.</p><span className="chip soon">Opening soon</span></article></div></div></section>
<section className="sec alt" id="how"><div className="wrap"><h2 className="sec-h">How it works</h2><ol className="steps">
<li><h3>Create your account</h3><p>It takes a minute. If you’re under 18, we email your parent or guardian to approve it.</p></li>
<li><h3>Activate for KES 100</h3><p>One secure payment through Paystack. We confirm it on our side before your membership starts.</p></li>
<li><h3>Find what fits you</h3><p>See opportunities for your age and level, and use new areas as they open.</p></li></ol></div></section>
<section className="sec" id="safety"><div className="wrap safety"><div><h2 className="sec-h">Built for student safety</h2><p className="sec-p">Most of our members are under 18, so safety rules are part of the product, not an add-on.</p></div><ul className="ticks">
<li>A parent or guardian approves every under-18 account before any payment.</li><li>No private messages between adults and students.</li><li>Phone numbers and contact details are never shown publicly.</li><li>Sponsored listings are always labelled.</li><li>Every opportunity links to its official source.</li></ul></div></section>
<section className="sec price" id="join"><div className="wrap"><div className="price-card"><p className="amount">KES 100</p><p className="lead">One payment for lifetime activation. No subscription, no renewal, under our published terms.</p><ul className="ticks">
<li>The Opportunity Radar now</li><li>The Vault, Academy and Arena as each one opens</li><li>Parent or guardian approval built in for under-18s</li></ul><a className="btn p" href="/register">Join for KES 100</a></div></div></section>
<section className="sec alt" id="faq"><div className="wrap narrow"><h2 className="sec-h">Questions</h2>
<details><summary>Do you give out scholarships?</summary><p>No. We list opportunities from official organisers and link to their pages. You apply with them directly.</p></details>
<details><summary>Do I have to pay to see opportunities?</summary><p>No. You can browse published opportunities without an account. Membership is for the full platform.</p></details>
<details><summary>Is it a subscription?</summary><p>No. KES 100 is a one-time lifetime activation under our terms.</p></details>
<details><summary>How do you check opportunities?</summary><p>A reviewer checks the organiser’s official page and records the date. A listing is marked verified only after that.</p></details>
<details><summary>What happens if I’m under 18?</summary><p>We ask for a parent or guardian’s email. They approve your account before you can pay.</p></details>
<details><summary>Is my information safe?</summary><p>We collect only what we need, and profiles are private by default. Read our <a href="/privacy">privacy notice</a>.</p></details></div></section>
<section className="final"><div className="wrap"><h2>Your next opportunity has a deadline. Start looking now.</h2><a className="btn p" href="/register">Join for KES 100</a></div></section>
<div className="sticky-cta"><a className="btn p" href="/register">Join for KES 100</a></div>
</div>
  );
}
