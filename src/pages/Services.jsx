import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getUser, naira } from "../api";
import Logo from "../components/Logo";

const serviceTabs = ["Withdraw", "Airtime", "Savings", "Cards"];

export default function Services() {
  const [tab, setTab] = useState("Withdraw");
  const [savingsMode, setSavingsMode] = useState("save");
  const [user, setUser] = useState(getUser());
  const [form, setForm] = useState({ amount: "", provider: "", customer: "", pin: "" });
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const me = await api.get("/auth/me");
      setUser(me.data);
      localStorage.setItem("user", JSON.stringify(me.data));
    } catch (err) {
      setNotice({ type: "error", text: err.response?.data?.message || "Unable to load your account" });
    }
  };
  useEffect(() => { load(); }, []);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setNotice({ type: "", text: "" });
    try {
      let res;
      if (tab === "Withdraw") {
        res = await api.post("/account/withdraw", { amount: Number(form.amount), pin: form.pin });
        setNotice({ type: "success", text: `Withdrawal recorded. Reference: ${res.data.reference}` });
      } else if (tab === "Airtime") {
        res = await api.post("/account/payment", { category: "airtime", provider: form.provider, customer: form.customer, amount: Number(form.amount), pin: form.pin });
        setNotice({ type: "success", text: `Airtime payment successful. Reference: ${res.data.reference}` });
      } else if (tab === "Savings") {
        res = savingsMode === "save"
          ? await api.post("/account/savings", { amount: Number(form.amount), pin: form.pin })
          : await api.post("/account/savings/withdraw", { amount: Number(form.amount), pin: form.pin });
        setNotice({ type: "success", text: `Savings updated. Your savings balance is ${naira(res.data.savingsBalance)}.` });
      }
      setForm({ amount: "", provider: "", customer: "", pin: "" });
      await load();
    } catch (err) {
      setNotice({ type: "error", text: err.response?.data?.message || "Something went wrong. Please try again." });
    }
    setBusy(false);
  };

  const isCard = tab === "Cards";
  return <div className="service-page">
    <header className="service-top"><Logo /><div><Link to="/dashboard" className="back-link">← Back to dashboard</Link><Link to="/profile" className="back-link">Profile</Link></div></header>
    <section className="service-heading"><span className="eyebrow">CIPHERBANK SERVICES</span><h1>Everyday banking services.</h1><p>Manage selected services from your secure CipherBank account.</p></section>
    <div className="service-layout">
      <aside className="service-menu"><p className="menu-label">BANKING</p>{serviceTabs.map((item) => <button key={item} className={tab === item ? "selected" : ""} onClick={() => { setTab(item); setNotice({ type: "", text: "" }); }}>{item}</button>)}</aside>
      <section className="service-panel">
        <div className="panel-title"><div><span className="eyebrow">YOUR ACCOUNT</span><h2>{tab}</h2></div><div className="mini-balance"><span>Available balance</span><b>{naira(user?.balance || 0)}</b></div></div>
        {notice.text && <div className={`feedback ${notice.type}`}>{notice.text}</div>}
        {isCard ? <div className="virtual-card-wrap"><div className="virtual-card"><div className="virtual-card-head"><b>CipherBank</b><span>VIRTUAL</span></div><div className="chip">▦</div><div className="card-number">•••• &nbsp; •••• &nbsp; •••• &nbsp; {String(user?.accountNumber || "0000").slice(-4)}</div><div className="virtual-card-foot"><div><small>CARD HOLDER</small><b>{user?.name || `${user?.firstName || "CIPHER"} ${user?.lastName || "USER"}`}</b></div><div><small>ACCOUNT</small><b>{user?.accountNumber || "—"}</b></div></div></div><p className="muted">This is a visual demo card for your project. It is not a payment card and cannot be used at merchants or ATMs.</p></div>
        : <>
          {tab === "Savings" && <div className="savings-mode"><button type="button" className={savingsMode === "save" ? "active" : ""} onClick={() => setSavingsMode("save")}>Add to savings</button><button type="button" className={savingsMode === "withdraw" ? "active" : ""} onClick={() => setSavingsMode("withdraw")}>Move to balance</button><span>Saved balance: {naira(user?.savingsBalance || 0)}</span></div>}
          <form className="service-form" onSubmit={submit}>
            <label>{tab === "Savings" ? (savingsMode === "save" ? "Amount to save (₦)" : "Amount to move back (₦)") : "Amount (₦)"}</label>
            <input name="amount" type="number" min="1" step="0.01" value={form.amount} onChange={change} placeholder="0.00" required />
            {tab === "Airtime" && <><label>Network provider</label><select name="provider" value={form.provider} onChange={change} required><option value="">Select provider</option>{["MTN", "Airtel", "Glo", "9mobile"].map((v) => <option key={v}>{v}</option>)}</select><label>Phone number</label><input name="customer" value={form.customer} onChange={change} placeholder="Enter phone number" required /></>}
            <label>Transaction PIN</label><input name="pin" type="password" inputMode="numeric" maxLength="4" value={form.pin} onChange={change} placeholder="4-digit PIN" required />
            <button className="primary-action" disabled={busy}>{busy ? "Processing..." : tab === "Savings" ? (savingsMode === "save" ? "Move to savings" : "Withdraw savings") : tab === "Withdraw" ? "Withdraw funds" : "Buy airtime"}</button>
          </form>
        </>}
      </section>
    </div>
  </div>;
}
