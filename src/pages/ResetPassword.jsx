import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api";
import Logo from "../components/Logo";
import PasswordInput from "../components/PasswordInput";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) return setError("Your passwords do not match.");
    setBusy(true);
    try {
      await api.post("/auth/reset-password", { token, password, confirmPassword });
      navigate("/login", { replace: true, state: { message: "Your password has been reset. You can now log in." } });
    } catch (err) {
      setError(err.response?.data?.message || "This reset link is invalid or has expired. Request a new one.");
    } finally {
      setBusy(false);
    }
  };

  return <main className="card auth password-reset-card">
    <Logo />
    <span className="eyebrow" style={{ marginTop: 28 }}>SECURE ACCOUNT RECOVERY</span>
    <h2>Choose a new password</h2>
    {!token ? <p className="error">This password reset link is incomplete. Request a new link.</p> : <form onSubmit={submit}>
      <label>New password</label>
      <PasswordInput name="password" value={password} onChange={(event) => setPassword(event.target.value)} />
      <label>Confirm new password</label>
      <PasswordInput name="confirmPassword" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
      <p className="muted">Use at least 8 characters, including uppercase and lowercase letters, a number and a symbol.</p>
      {error && <p className="error">{error}</p>}
      <button className="full" disabled={busy}>{busy ? "Updating password..." : "Reset password"}</button>
    </form>}
    <p className="muted"><Link className="link" to="/login">← Back to login</Link></p>
  </main>;
}
