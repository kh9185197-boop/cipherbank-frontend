import { useState } from "react";
import { Link } from "react-router-dom";
import cleanInput from "../cleanInput";
import api, { getUser } from "../api";
import imageToAvatar from "../imageToAvatar";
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

export default function Profile() {
  const saved = getUser();
  const [form, setForm] = useState({
    firstName: saved.firstName,
    lastName: saved.lastName,
    username: saved.username,
    email: saved.email,
    password: "",
  });
  const [avatar, setAvatar] = useState(saved.avatar || "");
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });
  const [pinForm, setPinForm] = useState({ password: "", pin: "", confirmPin: "" });
  const [pinMsg, setPinMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  const emailChanged = form.email.trim().toLowerCase() !== saved.email;
  const rules = getRules(pw.newPassword);
  const match = pw.confirmPassword !== "" && pw.newPassword === pw.confirmPassword;
  const pwValid = pw.currentPassword && rules.every((r) => r.ok) && match;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: cleanInput(e.target.name, e.target.value) });
  const handlePinChange = (e) => setPinForm({ ...pinForm, [e.target.name]: cleanInput(e.target.name, e.target.value) });
  const pinMatch = pinForm.confirmPin !== "" && pinForm.pin === pinForm.confirmPin;
  const pinValid = pinForm.password && /^\d{4}$/.test(pinForm.pin) && pinMatch;
  const handlePwChange = (e) => setPw({ ...pw, [e.target.name]: e.target.value });

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileMsg({ type: "error", text: "Choose an image file" });
      return;
    }
    try {
      setAvatar(await imageToAvatar(file));
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message });
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: "", text: "" });
    setBusy(true);
    try {
      const res = await api.put("/auth/profile", { ...form, avatar });
      localStorage.setItem("user", JSON.stringify(res.data));
      setForm({ ...form, password: "" });
      setProfileMsg({ type: "success", text: "Profile updated" });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.response?.data?.message || "Something went wrong" });
    }
    setBusy(false);
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwMsg({ type: "", text: "" });
    setBusy(true);
    try {
      await api.put("/auth/password", pw);
      setPw({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPwMsg({ type: "success", text: "Password updated" });
    } catch (err) {
      setPwMsg({ type: "error", text: err.response?.data?.message || "Something went wrong" });
    }
    setBusy(false);
  };

  const savePin = async (e) => {
    e.preventDefault();
    setPinMsg({ type: "", text: "" });
    setBusy(true);
    try {
      const res = await api.put("/auth/pin", pinForm);
      localStorage.setItem("user", JSON.stringify(res.data));
      setPinForm({ password: "", pin: "", confirmPin: "" });
      setPinMsg({ type: "success", text: "Transaction PIN saved" });
    } catch (err) {
      setPinMsg({ type: "error", text: err.response?.data?.message || "Something went wrong" });
    }
    setBusy(false);
  };

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="row" style={{ marginBottom: 20 }}>
        <Logo />
        <Link className="link" to="/dashboard">Back to dashboard</Link>
      </div>

      <div className="card">
        <h2>My profile</h2>
        <form onSubmit={saveProfile}>
          <div className="photo">
            <Avatar user={{ avatar, firstName: form.firstName, lastName: form.lastName }} size={80} />
            <div>
              <input type="file" accept="image/*" onChange={handlePhoto} />
              {avatar && (
                <button type="button" className="ghost" style={{ marginTop: 8, padding: "6px 12px" }} onClick={() => setAvatar("")}>
                  Remove photo
                </button>
              )}
            </div>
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
          {emailChanged && (
            <>
              <label>Current password (needed to change email)</label>
              <PasswordInput name="password" value={form.password} onChange={handleChange} />
            </>
          )}
          <div className="two">
            <div>
              <label>Account number</label>
              <input value={saved.accountNumber} disabled />
            </div>
            <div>
              <label>Member since</label>
              <input value={new Date(saved.createdAt).toLocaleDateString()} disabled />
            </div>
          </div>
          {profileMsg.text && <p className={profileMsg.type}>{profileMsg.text}</p>}
          <button type="submit" disabled={busy}>Save changes</button>
        </form>
      </div>

      <div className="card">
        <h2>Change password</h2>
        <form onSubmit={savePassword}>
          <label>Current password</label>
          <PasswordInput name="currentPassword" value={pw.currentPassword} onChange={handlePwChange} />
          <label>New password</label>
          <PasswordInput name="newPassword" value={pw.newPassword} onChange={handlePwChange} />
          <ul className="rules">
            {rules.map((r) => (
              <li key={r.text} className={r.ok ? "ok" : ""}>{r.ok ? "✓" : "✗"} {r.text}</li>
            ))}
          </ul>
          <label>Confirm new password</label>
          <PasswordInput name="confirmPassword" value={pw.confirmPassword} onChange={handlePwChange} />
          {pw.confirmPassword && (
            <p className={match ? "success" : "error"}>{match ? "Passwords match" : "Passwords do not match"}</p>
          )}
          {pwMsg.text && <p className={pwMsg.type}>{pwMsg.text}</p>}
          <button type="submit" disabled={!pwValid || busy}>Update password</button>
        </form>
      </div>

      <div className="card">
        <h2>Transaction PIN</h2>
        <p className="muted">
          {saved.hasPin ? "Your 4-digit PIN is used to confirm transfers." : "You have not set a PIN yet. You need one to send money."}
        </p>
        <form onSubmit={savePin}>
          <label>Login password</label>
          <PasswordInput name="password" value={pinForm.password} onChange={handlePinChange} />
          <label>New PIN (4 digits)</label>
          <PasswordInput numeric name="pin" value={pinForm.pin} onChange={handlePinChange} />
          <label>Confirm new PIN</label>
          <PasswordInput numeric name="confirmPin" value={pinForm.confirmPin} onChange={handlePinChange} />
          {pinForm.confirmPin && (
            <p className={pinMatch ? "success" : "error"}>{pinMatch ? "PINs match" : "PINs do not match"}</p>
          )}
          {pinMsg.text && <p className={pinMsg.type}>{pinMsg.text}</p>}
          <button type="submit" disabled={!pinValid || busy}>{saved.hasPin ? "Change PIN" : "Set PIN"}</button>
        </form>
      </div>
    </div>
  );
}
