import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";

const SUPPORT_EMAIL = "support@cipherbank.com";
const helpItems = [
  { title: "How do I transfer money?", text: "Open Transfers, enter the recipient's CipherBank account number, confirm the recipient details, enter an amount and approve with your transaction PIN." },
  { title: "Where can I find my account number?", text: "Open My account from the dashboard menu. Your account number is displayed there with a copy button." },
  { title: "Where can I see my transactions?", text: "Choose Transactions in the dashboard menu to review, search and filter your account activity." },
  { title: "How do I update my details or PIN?", text: "Open Settings & profile to update your personal details, password or transaction PIN." },
];

export default function Help() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const contactSupport = (event) => {
    event.preventDefault();
    const subject = encodeURIComponent("CipherBank Support Request");
    const body = encodeURIComponent(`Name: ${form.name || "Not provided"}\nEmail: ${form.email || "Not provided"}\n\nHow can we help?\n${form.message}`);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  };


  return <main className="help-page">
    <header className="help-topbar"><Logo/><Link to="/dashboard" className="back-link">← Back to dashboard</Link></header>
    <section className="help-hero"><span className="eyebrow">CIPHERBANK SUPPORT</span><h1>How can we help?</h1><p>Find quick answers or send a message to the CipherBank support team.</p></section>
    <section className="help-content">
      <div className="help-faq"><span className="eyebrow">QUICK ANSWERS</span><h2>Frequently asked questions</h2>
        {helpItems.map((item) => <article className="help-item" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}
      </div>
      <aside className="help-contact"><div className="help-contact-icon">✉</div><h2>Still need help?</h2><p>Write a short message and we'll prepare an email addressed to CipherBank support.</p>
        <form className="help-contact-form" onSubmit={contactSupport}>
          <label htmlFor="support-name">Your name</label><input id="support-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" required />
          <label htmlFor="support-email">Your email</label><input id="support-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required />
          <label htmlFor="support-message">How can we help?</label><textarea id="support-message" required rows="4" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe what you need help with..." />
          <button type="submit" className="support-send">Open email to support</button>
        </form>
      </aside>
    </section>
  </main>;
}
