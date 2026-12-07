import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import cleanInput from "../cleanInput";
import api from "../api";
import Logo from "../components/Logo";
import Avatar from "../components/Avatar";
import PasswordInput from "../components/PasswordInput";

const getRules = (p) => [
  { ok: p.length >= 8, text: "At least 8 characters" },
  { ok: /[a-z]/.test(p), text: "A lowercase letter" },
  { ok: /[A-Z]/.test(p), text: "An uppercase letter" },
  { ok: /\d/.test(p), text: "A number" },
  { ok: /[^A-Za-z0-9]/.test(p), text: "A symbol like @ # $ !" },
];

export default function Register() {
  const [form, setForm] = useState({ firstName: "", lastName: "", username: "", email: "", password: "", confirmPassword: "", pin: "", confirmPin: "" });
  const [avatar, setAvatar] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  const rules = getRules(form.password);
  const match = form.confirmPassword !== "" && form.password === form.confirmPassword;
  const valid =
    form.firstName && form.lastName && form.username && form.email &&
    rules.every((r) => r.ok) && match && /^\d{4}$/.test(form.pin) && form.pin === form.confirmPin;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: cleanInput(e.target.name, e.target.value) });

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 200;
        const min = Math.min(img.width, img.height);
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        canvas.getContext("2d").drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);
        setAvatar(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (valid && !busy) setShowConfirm(true);
  };

  const createAccount = async () => {
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/auth/register", { ...form, avatar });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setShowConfirm(false);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot reach the server");
    }
    setBusy(false);
  };

  return (
    <div className="card auth">
      <Logo />
      <h2>Open your account</h2>
      <p className="muted">Get ₦5,000 when you sign up.</p>
      <form onSubmit={handleSubmit}>
        <div className="photo">
          <Avatar user={{ avatar, firstName: form.firstName, lastName: form.lastName }} size={64} />
          <input type="file" accept="image/*" onChange={handlePhoto} />
        </div>
        <div className="two">
          <div>
            <label>First name</label>
            <input name="firstName" value={form.firstName} onChange={handleChange} />
          </div>
          <div>
            <label>Last name</label>
            <input name="lastName" value={form.lastName} onChange={handleChange} />
          </div>
        </div>
        <label>Username</label>
        <input name="username" value={form.username} onChange={handleChange} />
        <p className="muted" style={{ margin: "-6px 0 10px" }}>Needs a letter. Numbers and _ . - are optional.</p>
        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} />
        <label>Password</label>
        <PasswordInput name="password" value={form.password} onChange={handleChange} />
        <ul className="rules">
          {rules.map((r) => (
            <li key={r.text} className={r.ok ? "ok" : ""}>{r.ok ? "✓" : "✗"} {r.text}</li>
          ))}
        </ul>
        <label>Confirm password</label>
        <PasswordInput name="confirmPassword" value={form.confirmPassword} onChange={handleChange} />
        {form.confirmPassword && (
          <p className={match ? "success" : "error"}>{match ? "Passwords match" : "Passwords do not match"}</p>
        )}
        <label>Transaction PIN (4 digits, for sending money)</label>
        <PasswordInput numeric name="pin" value={form.pin} onChange={handleChange} />
        <label>Confirm PIN</label>
        <PasswordInput numeric name="confirmPin" value={form.confirmPin} onChange={handleChange} />
        {form.confirmPin && (
          <p className={form.pin === form.confirmPin ? "success" : "error"}>
            {form.pin === form.confirmPin ? "PINs match" : "PINs do not match"}
          </p>
        )}
        {error && <p className="error">{error}</p>}
        <button className="full" type="submit" disabled={!valid || busy}>
          Create account
        </button>
      </form>
      <p className="muted">Have an account? <Link className="link" to="/login">Login</Link></p>
      {showConfirm && <div className="modal signup-confirm-backdrop" role="presentation">
        <section className="card signup-confirm" role="dialog" aria-modal="true" aria-labelledby="signup-confirm-title">
          <div className="signup-confirm-icon">✓</div>
          <span className="eyebrow">CIPHERBANK ACCOUNT</span>
          <h2 id="signup-confirm-title">Ready to open your account?</h2>
          <p className="muted">Please confirm that your details are correct. Your account will be created and your welcome bonus will be credited after you continue.</p>
          {error && <p className="error">{error}</p>}
          <div className="signup-confirm-actions">
            <button type="button" className="ghost" onClick={() => setShowConfirm(false)} disabled={busy}>Review details</button>
            <button type="button" onClick={createAccount} disabled={busy}>{busy ? "Creating account..." : "Yes, create my account"}</button>
          </div>
        </section>
      </div>}
    </div>
  );
}
