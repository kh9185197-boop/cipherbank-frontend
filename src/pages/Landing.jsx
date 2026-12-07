import { Link } from "react-router-dom";
import Logo from "../components/Logo";

const features = [
  { icon: "↗", title: "Instant transfers", text: "Send money to other CipherBank users with a simple account number." },
  { icon: "◷", title: "Clear transactions", text: "Keep track of every debit and credit from one organised history." },
  { icon: "♧", title: "Built-in security", text: "Protected sign-in, transaction PINs and account activity alerts." },
];

export default function Landing() {
  const loggedIn = !!localStorage.getItem("token");
  return <div className="landing-page">
    <header className="landing-nav"><Logo size={40}/><nav><a href="#home">Home</a><a href="#features">Features</a><a href="#security">Security</a></nav><div className="nav-actions">{loggedIn ? <Link className="nav-login" to="/dashboard">Dashboard</Link> : <><Link className="nav-login" to="/login">Log in</Link><Link className="nav-cta" to="/register">Open an account <span>↗</span></Link></>}</div></header>
    <main id="home" className="landing-hero"><div className="hero-copy"><span className="hero-tag"><i/> BANKING MADE SIMPLE</span><h1>Your money.<br/><em>Your move.</em></h1><p>Bank with confidence, move money with ease, and stay in control of your everyday finances — all in one place.</p><div className="hero-actions"><Link to="/register" className="hero-primary">Get started <span>→</span></Link><Link to="/login" className="hero-secondary">I already have an account</Link></div><div className="hero-proof"><div className="proof-avatars"><span>C</span><span>B</span><span>+</span></div><div><b>Banking that puts you first</b><small>Simple. Secure. Convenient.</small></div></div></div>
      <div className="hero-visual"><div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/><div className="hero-card"><div className="hero-card-top"><span className="mini-shield">◆</span><b>CipherBank</b><span className="card-dots">•••</span></div><small>AVAILABLE BALANCE</small><h2>₦ 2,450,800<span>.00</span></h2><div className="hero-card-bottom"><div><small>ACCOUNT HOLDER</small><b>YOUR NAME</b></div><div><small>ACCOUNT NUMBER</small><b>•••• •••• 2481</b></div></div><div className="card-glow"/></div><div className="float-note note-transfer"><span>↗</span><div><b>Transfer sent</b><small>Just now · Successful</small></div><strong>−₦25,000</strong></div><div className="float-note note-credit"><span>✓</span><div><b>Money received</b><small>Account credited</small></div><strong>+₦80,000</strong></div><div className="visual-caption"><span/> YOUR FINANCES, IN FOCUS</div></div>
    </main>
    <section className="trust-strip"><span>MADE FOR EVERYDAY BANKING</span><b>Easy transfers</b><b>Real-time alerts</b><b>Account control</b><b>Secure access</b></section>
    <section id="features" className="landing-features"><div className="section-intro"><span className="eyebrow">BANKING, WITHOUT THE FUSS</span><h2>Everything you need.<br/><em>Nothing you don't.</em></h2><p>Helpful tools that make managing your money feel straightforward.</p></div><div className="feature-grid">{features.map((f) => <article className="feature-card" key={f.title}><span className="feature-icon">{f.icon}</span><h3>{f.title}</h3><p>{f.text}</p><span className="feature-arrow">↗</span></article>)}</div></section>
    <section id="security" className="security-band"><div><span className="eyebrow">YOUR SECURITY MATTERS</span><h2>Confidence in every<br/>transaction.</h2><p>Your account is protected with secure authentication and PIN-confirmed transfers. You stay informed with transaction notifications.</p><Link to="/register">Join CipherBank <span>→</span></Link></div><div className="security-mark"><div className="shield-large">✓</div><b>Security at every step</b><small>Protected access · Account alerts · PIN confirmation</small></div></section>
    <footer className="landing-footer"><Logo size={32}/><span>© {new Date().getFullYear()} CipherBank. All rights reserved.</span><div><Link to="/login">Login</Link><Link to="/register">Create account</Link></div></footer>
  </div>;
}
