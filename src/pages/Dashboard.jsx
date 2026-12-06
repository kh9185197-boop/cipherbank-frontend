import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getUser, naira } from "../api";
import Logo from "../components/Logo";
import Avatar from "../components/Avatar";
import ReceiverCard from "../components/ReceiverCard";
import PasswordInput from "../components/PasswordInput";

export default function Dashboard() {
  const navigate = useNavigate();
  const lastUnread = useRef(0);
  const [user, setUser] = useState(getUser());
  const [transactions, setTransactions] = useState([]);
  const [notes, setNotes] = useState({ items: [], unread: 0 });
  const [banner, setBanner] = useState(null);
  const [showNotes, setShowNotes] = useState(false);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ accountNumber: "", amount: "", narration: "" });
  const [receiver, setReceiver] = useState(null);
  const [lookupError, setLookupError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [pin, setPin] = useState("");
  const [modalError, setModalError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const loadData = async () => {
    try {
      const [me, tx, nt] = await Promise.all([
        api.get("/auth/me"),
        api.get("/account/transactions"),
        api.get("/account/notifications"),
      ]);
      setUser(me.data);
      setTransactions(tx.data);
      setNotes(nt.data);
      localStorage.setItem("user", JSON.stringify(me.data));
      if (nt.data.unread > lastUnread.current && nt.data.items.length > 0) {
        setBanner(nt.data.items[0]);
      }
      lastUnread.current = nt.data.unread;
    } catch (err) {
      if (err.response?.status === 401) logout();
    }
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 8000);
    return () => clearInterval(timer);
  }, []);

  const toggleNotes = async () => {
    const opening = !showNotes;
    setShowNotes(opening);
    if (opening && notes.unread > 0) {
      await api.post("/account/notifications/read");
      lastUnread.current = 0;
      loadData();
    }
  };

  const handleAccount = async (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    setForm({ ...form, accountNumber: value });
    setReceiver(null);
    setLookupError("");
    if (value.length === 10) {
      try {
        const res = await api.get("/account/lookup/" + value);
        setReceiver(res.data);
      } catch (err) {
        setLookupError(err.response?.data?.message || "Lookup failed");
      }
    }
  };

  const sendMoney = async () => {
    setModalError("");
    setBusy(true);
    try {
      const res = await api.post("/account/transfer", {
        accountNumber: form.accountNumber,
        amount: Number(form.amount),
        narration: form.narration,
        pin,
      });
      setConfirming(false);
      setPin("");
      setForm({ accountNumber: "", amount: "", narration: "" });
      setReceiver(null);
      setMessage("Sent " + naira(form.amount) + " to " + res.data.receiverName + ". Ref: " + res.data.reference);
      loadData();
    } catch (err) {
      setModalError(err.response?.data?.message || "Something went wrong");
    }
    setBusy(false);
  };

  const copyAccount = () => navigator.clipboard.writeText(user.accountNumber);

  const describe = (t) => {
    if (t.type === "bonus") return "Welcome bonus";
    return (t.kind === "debit" ? "Transfer to " : "Transfer from ") + (t.counterparty?.name || "Unknown");
  };

  const shown = transactions.filter((t) => filter === "all" || t.kind === filter);
  const totalIn = transactions.filter((t) => t.kind === "credit").reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter((t) => t.kind === "debit").reduce((s, t) => s + t.amount, 0);
  const amountOk = Number(form.amount) >= 1;

  return (
    <div className="container">
      <div className="row" style={{ marginBottom: 20 }}>
        <Logo />
        <div className="row">
          {user.role === "admin" && <Link className="link" to="/admin">Admin</Link>}
          <Link className="link" to="/profile">Profile</Link>
          <div style={{ position: "relative" }}>
            <button className="bell" onClick={toggleNotes}>
              🔔{notes.unread > 0 && <span className="badge">{notes.unread}</span>}
            </button>
            {showNotes && (
              <div className="dropdown">
                {notes.items.length === 0 && <div className="note muted">No alerts yet</div>}
                {notes.items.map((n) => (
                  <div className={"note " + n.kind} key={n._id}>
                    <b>{n.title}</b>
                    <div>{n.message}</div>
                    <div className="muted">{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className="ghost" onClick={logout}>Logout</button>
        </div>
      </div>

      {banner && (
        <div className="banner">
          <div><b>{banner.title}:</b> {banner.message}</div>
          <button className="ghost" onClick={() => setBanner(null)}>Dismiss</button>
        </div>
      )}

      <div className="card row">
        <div className="row" style={{ justifyContent: "flex-start" }}>
          <Avatar user={user} size={64} />
          <div>
            <h2 style={{ margin: 0 }}>{user.name}</h2>
            <p className="muted" style={{ margin: "4px 0" }}>@{user.username}</p>
            <p className="muted" style={{ margin: 0 }}>
              Account: <b>{user.accountNumber}</b>{" "}
              <button className="ghost" style={{ padding: "2px 8px", fontSize: 12 }} onClick={copyAccount}>Copy</button>
            </p>
          </div>
        </div>
        <div>
          <p className="muted" style={{ margin: 0 }}>Available balance</p>
          <div className="balance">{naira(user.balance)}</div>
          <span className="in">In {naira(totalIn)}</span> · <span className="out">Out {naira(totalOut)}</span>
        </div>
      </div>

      <div className="card">
        <h3>Send money</h3>
        <p className="muted">Transfer to any CipherBank account.</p>
        <div className="grid">
          <div>
            <label>Receiver account number</label>
            <input value={form.accountNumber} onChange={handleAccount} placeholder="10 digit account number" inputMode="numeric" />
            {receiver && <ReceiverCard receiver={receiver} />}
            {lookupError && <p className="error">{lookupError}</p>}
          </div>
          <div>
            <label>Amount (₦)</label>
            <input type="number" min="1" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div>
            <label>Narration (optional)</label>
            <input maxLength={100} value={form.narration} onChange={(e) => setForm({ ...form, narration: e.target.value })} />
          </div>
        </div>
        {message && <p className="success">{message}</p>}
        {!user.hasPin && <p className="error">Set your transaction PIN in your <Link className="link" to="/profile">Profile</Link> before sending money.</p>}
        <button disabled={!receiver || !amountOk || !user.hasPin} onClick={() => { setModalError(""); setConfirming(true); }}>Continue</button>
      </div>

      <div className="card">
        <div className="row">
          <h3>Transaction history</h3>
          <div className="tabs">
            <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All</button>
            <button className={filter === "credit" ? "active" : ""} onClick={() => setFilter("credit")}>Money in</button>
            <button className={filter === "debit" ? "active" : ""} onClick={() => setFilter("debit")}>Money out</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Reference</th><th>Details</th><th>Narration</th><th>Amount</th><th>Balance</th><th>Status</th></tr>
            </thead>
            <tbody>
              {shown.map((t) => (
                <tr key={t.id}>
                  <td>{new Date(t.createdAt).toLocaleString()}</td>
                  <td>{t.reference}</td>
                  <td>{describe(t)}{t.counterparty && <div className="muted">{t.counterparty.accountNumber}</div>}</td>
                  <td>{t.narration || "-"}</td>
                  <td className={t.kind === "debit" ? "out" : "in"}>{t.kind === "debit" ? "-" : "+"}{naira(t.amount)}</td>
                  <td>{naira(t.balanceAfter)}</td>
                  <td><span className="pill">Successful</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && <p className="muted">No transactions yet</p>}
        </div>
      </div>

      {confirming && (
        <div className="modal">
          <div className="card">
            <h3>Confirm transfer</h3>
            <ReceiverCard receiver={receiver} />
            <p>Send <b>{naira(form.amount)}</b> to <b>{receiver.name}</b> (account {form.accountNumber})?</p>
            <label>Enter your 4-digit transaction PIN</label>
            <PasswordInput numeric name="pin" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} />
            {modalError && <p className="error">{modalError}</p>}
            <div className="row">
              <button className="ghost" onClick={() => { setConfirming(false); setPin(""); }}>Cancel</button>
              <button disabled={pin.length !== 4 || busy} onClick={sendMoney}>{busy ? "Sending..." : "Send money"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
