import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import Logo from "../components/Logo";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const response = await api.post("/auth/forgot-password", { email: email.trim() });
      setMessage(response.data.message || "If an account exists for that email, a password reset link has been sent.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to process your request. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return <main className="card auth password-reset-card">
    <Logo />
    <span className="eyebrow" style={{ marginTop: 28 }}>ACCOUNT RECOVERY</span>
    <h2>Forgot your password?</h2>
    <p className="muted">Enter the email address connected to your CipherBank account. If it matches an account, we'll send you a secure reset link.</p>
    <form onSubmit={submit}>
      <label htmlFor="recovery-email">Email address</label>
      <input id="recovery-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <button className="full" disabled={busy}>{busy ? "Sending..." : "Send reset link"}</button>
    </form>
    <p className="muted"><Link className="link" to="/login">← Back to login</Link></p>
  </main>;
}
