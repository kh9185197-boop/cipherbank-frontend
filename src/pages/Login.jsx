import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import Logo from "../components/Logo";
import PasswordInput from "../components/PasswordInput";

export default function Login() {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate(res.data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot reach the server");
    }
  };

  return (
    <div className="card auth">
      <Logo />
      <h2>Welcome back</h2>
      {location.state?.message && <p className="success">{location.state.message}</p>}
      <form onSubmit={handleSubmit}>
        <label>Username or email</label>
        <input name="identifier" value={form.identifier} onChange={handleChange} />
        <div className="login-password-heading"><label>Password</label><Link className="forgot-password-link" to="/forgot-password">Forgot password?</Link></div>
        <PasswordInput name="password" value={form.password} onChange={handleChange} />
        {error && <p className="error">{error}</p>}
        <button className="full" type="submit">Login</button>
      </form>
      <p className="muted">No account? <Link className="link" to="/register">Register</Link></p>
    </div>
  );
}
