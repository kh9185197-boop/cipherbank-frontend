import { Link } from "react-router-dom";
import Logo from "../components/Logo";

const strip = [
  { title: "Hashed passwords", text: "Never stored in plain text" },
  { title: "4-digit PIN", text: "Required for every transfer" },
  { title: "Login protection", text: "Repeated wrong attempts are blocked" },
  { title: "Instant alerts", text: "In the app and by email" },
];

const features = [
  { title: "Free account with a welcome bonus", text: "Register with your name, username and email. ₦5,000 is added to your account straight away." },
  { title: "Send money with a PIN", text: "Enter an account number, check the name and photo, then approve the transfer with your 4-digit PIN." },
  { title: "Credit and debit alerts", text: "The sender and the receiver both get an alert as soon as a transfer is made." },
  { title: "Complete transaction history", text: "Every transaction shows the date, reference number, amount and your balance afterwards." },
  { title: "A profile you control", text: "Change your photo, username, password and PIN whenever you need to." },
  { title: "Welcome email", text: "When you register, a welcome email with your account number is sent to your inbox." },
];

const security = [
  "Passwords are hashed with bcrypt, so nobody can read them, including the administrators.",
  "Login sessions expire after one hour.",
  "Too many wrong password or PIN attempts are blocked for 15 minutes.",
  "Every transfer needs your 4-digit transaction PIN.",
  "Admin pages are protected by role checks on the server.",
  "All inputs are checked on the server, and security headers are added to every response.",
];

const steps = [
  { title: "Create your account", text: "Fill in your details, choose a strong password and set a 4-digit transaction PIN." },
  { title: "Receive ₦5,000", text: "Your welcome bonus is added to your balance as soon as you register." },
  { title: "Send money", text: "Type an account number, confirm the person's name and photo, then enter your PIN." },
];

const faqs = [
  { q: "Is CipherBank a real bank?", a: "No. CipherBank is a school project. The balances are simulated and no real money is held or moved." },
  { q: "Can I send money to another bank?", a: "No. Money moves only between CipherBank accounts." },
  { q: "How much do I get when I sign up?", a: "Every new account receives ₦5,000 once, when it is created." },
  { q: "What if I forget my transaction PIN?", a: "Open your profile and set a new PIN. You confirm the change with your login password." },
  { q: "Can anyone see my password?", a: "No. Only a hashed version is stored, which cannot be turned back into your password." },
];

export default function Landing() {
  const loggedIn = !!localStorage.getItem("token");

  return (
    <div>
      <header className="lp-header">
        <div className="lp-bar">
          <Logo />
          <nav className="lp-nav">
            <a href="#features">Features</a>
            <a href="#security">Security</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="lp-actions">
            {loggedIn ? (
              <Link to="/dashboard"><button>Dashboard</button></Link>
            ) : (
              <>
                <Link className="link" to="/login">Login</Link>
                <Link to="/register"><button>Open an account</button></Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="lp-wrap lp-hero">
        <div>
          <h1>A simple way to send and receive money.</h1>
          <p>Open a free CipherBank account in minutes. Get ₦5,000 when you sign up and send money to other CipherBank users with just their account number.</p>
          <div className="lp-buttons">
            <Link to="/register"><button>Open an account</button></Link>
            <Link to="/login"><button className="ghost">Login</button></Link>
          </div>
        </div>
        <div className="lp-screen">
          <p className="muted">Available balance</p>
          <div className="balance">₦5,000.00</div>
          <p className="muted">Account number 3041928475</p>
          <div className="lp-row">
            <span>Transfer to Tunde Bello</span>
            <span className="out">-₦1,500.00</span>
          </div>
          <div className="lp-row">
            <span>Transfer from Ada Obi</span>
            <span className="in">+₦2,000.00</span>
          </div>
          <p className="lp-note">Sample screen</p>
        </div>
      </div>

      <div className="lp-alt lp-strip">
        <div className="lp-strip-grid">
          {strip.map((s) => (
            <div key={s.title}>
              <b>{s.title}</b>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      <section id="features" className="lp-wrap">
        <h2 className="lp-title">What you can do with CipherBank</h2>
        <p className="lp-sub">Everything you need to send, receive and keep track of your money in one place.</p>
        <div className="lp-grid">
          {features.map((f) => (
            <div className="lp-item" key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="security" className="lp-alt">
        <div className="lp-wrap lp-two">
          <div>
            <h2 className="lp-title">Built to keep your account safe</h2>
            <p className="lp-sub">Security is part of every step, from registration to every transfer.</p>
          </div>
          <ul className="lp-list">
            {security.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="how" className="lp-wrap">
        <h2 className="lp-title">How it works</h2>
        <p className="lp-sub">You can be ready to send money in three steps.</p>
        <div className="lp-grid">
          {steps.map((s, i) => (
            <div className="lp-item" key={s.title}>
              <div className="lp-number">0{i + 1}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="lp-alt">
        <div className="lp-wrap">
          <h2 className="lp-title">Frequently asked questions</h2>
          <div className="lp-faq">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="lp-wrap lp-cta">
        <h2 className="lp-title">Open your CipherBank account</h2>
        <p className="lp-sub">It takes a few minutes and you start with ₦5,000.</p>
        <Link to="/register"><button>Open an account</button></Link>
      </div>

      <footer className="lp-footer">
        <div className="lp-wrap lp-footer-grid">
          <div>
            <Logo size={30} />
            <p>CipherBank is a school project. It does not hold or move real money.</p>
          </div>
          <div>
            <h4>Account</h4>
            <Link to="/login">Login</Link>
            <Link to="/register">Open an account</Link>
          </div>
          <div>
            <h4>Learn more</h4>
            <a href="#features">Features</a>
            <a href="#security">Security</a>
            <a href="#faq">FAQ</a>
          </div>
        </div>
        <div className="lp-legal">© 2026 CipherBank. All rights reserved.</div>
      </footer>
    </div>
  );
}