import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { getUser, naira } from "../api";
import Logo from "../components/Logo";
import Avatar from "../components/Avatar";
import ReceiverCard from "../components/ReceiverCard";
import PasswordInput from "../components/PasswordInput";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const page = location.pathname;
  const lastUnread = useRef(0);
  const [user, setUser] = useState(getUser());
  const [transactions, setTransactions] = useState([]);
  const [notes, setNotes] = useState({ items: [], unread: 0 });
  const [banner, setBanner] = useState(null);
  const [showNotes, setShowNotes] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ accountNumber: "", amount: "", narration: "" });
  const [receiver, setReceiver] = useState(null);
  const [lookupError, setLookupError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [pin, setPin] = useState("");
  const [modalError, setModalError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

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
    const labels = { bonus: "Welcome bonus", deposit: "Deposit", withdrawal: "Withdrawal", airtime: "Airtime purchase", data: "Data purchase", bill: "Bill payment", savings: "Savings" };
    if (labels[t.type]) return labels[t.type];
    return (t.kind === "debit" ? "Transfer to " : "Transfer from ") + (t.counterparty?.name || "Unknown");
  };

  const shown = transactions.filter((t) => {
    const matchesFilter = filter === "all" || t.kind === filter;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [t.reference, t.narration, t.type, t.counterparty?.name].some((value) => String(value || "").toLowerCase().includes(query));
    return matchesFilter && matchesSearch;
  });

  const downloadStatement = () => {
    const rows = [["Date", "Reference", "Type", "Details", "Narration", "Amount", "Balance"]];
    shown.forEach((t) => rows.push([new Date(t.createdAt).toISOString(), t.reference, t.kind, describe(t), t.narration || "", `${t.kind === "debit" ? "-" : "+"}${t.amount}`, t.balanceAfter ?? ""]));
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "cipherbank-statement.csv"; link.click(); URL.revokeObjectURL(url);
  };
  const totalIn = transactions.filter((t) => t.kind === "credit").reduce((s, t) => s + t.amount, 0);
  const totalOut = transactions.filter((t) => t.kind === "debit").reduce((s, t) => s + t.amount, 0);
  const amountOk = Number(form.amount) >= 1;

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Logo size={38} />
        <span className="sidebar-caption">WORKSPACE</span>
        <Link className={`side-link ${page === "/dashboard" ? "active" : ""}`} to="/dashboard"><span>⌂</span> Overview</Link>
        <Link className={`side-link ${page === "/account" ? "active" : ""}`} to="/account"><span>▣</span> My account</Link>
        <Link className={`side-link ${page === "/transfer" ? "active" : ""}`} to="/transfer"><span>↗</span> Transfers</Link>
        <Link className={`side-link ${page === "/transactions" ? "active" : ""}`} to="/transactions"><span>◷</span> Transactions</Link>
        <Link className={`side-link ${page === "/services" ? "active" : ""}`} to="/services"><span>✣</span> Banking services</Link>
        <span className="sidebar-caption sidebar-bottom-caption">PREFERENCES</span>
        <Link className="side-link" to="/profile"><span>⚙</span> Settings & profile</Link>
        {user.role === "admin" && <Link className="side-link" to="/admin"><span>▥</span> Admin panel</Link>}
        <Link className="sidebar-help sidebar-help-link" to="/help"><b>Need a hand?</b><small>Visit Help & Support for answers and contact details.</small><span>Get help →</span></Link>
        <button className="sidebar-logout" onClick={() => setShowLogoutConfirm(true)}>↪ &nbsp; Sign out</button>
      </aside>
      <main className="dashboard-main">
      <div className="dashboard-topbar">
        <div><span className="eyebrow">YOUR FINANCIAL SPACE</span><h1>{page === "/account" ? "My account" : page === "/transfer" ? "Transfers" : page === "/transactions" ? "Transactions" : "Good day, " + (user.firstName || user.name || "there") + " 👋"}</h1></div>
        <div className="row">
          {user.role === "admin" && <Link className="link" to="/admin">Admin</Link>}
          <Link className="profile-chip" to="/profile"><Avatar user={user} size={34}/><span>{user.username || "Profile"}</span></Link>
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
          <button className="ghost" onClick={() => setShowLogoutConfirm(true)}>Logout</button>
        </div>
      </div>

      {banner && (
        <div className="banner">
          <div><b>{banner.title}:</b> {banner.message}</div>
          <button className="ghost" onClick={() => setBanner(null)}>Dismiss</button>
        </div>
      )}

      {page === "/dashboard" && <div className="card row account-overview" id="account">
        <div className="row" style={{ justifyContent: "flex-start" }}>
          <Avatar user={user} size={64} />
          <div>
            <h2 style={{ margin: 0 }}>{user.name}</h2>
            <p className="muted" style={{ margin: "4px 0" }}>@{user.username}</p>
            <p className="muted" style={{ margin: 0 }}>
              Account: <b>{user.accountNumber}</b>{" "}
              <button className="account-copy-button" onClick={copyAccount}>Copy</button>
            </p>
          </div>
        </div>
        <div>
          <p className="muted" style={{ margin: 0 }}>Available balance</p>
          <div className="balance">{naira(user.balance)}</div>
          <span className="in">In {naira(totalIn)}</span> · <span className="out">Out {naira(totalOut)}</span>
        </div>
      </div>}

      {page === "/account" && <section className="card account-details-page">
        <div className="account-details-heading"><Avatar user={user} size={68}/><div><span className="eyebrow">CIPHERBANK ACCOUNT</span><h2>{user.name || `${user.firstName || ""} ${user.lastName || ""}`}</h2><p className="muted">Your personal account information</p></div></div>
        <div className="account-details-balance"><span>Available balance</span><strong>{naira(user.balance)}</strong></div>
        <div className="account-details-grid">
          <div><small>Account number</small><strong>{user.accountNumber || "—"}</strong><button className="account-copy-button" onClick={copyAccount}>Copy account number</button></div>
          <div><small>Account holder</small><strong>{user.name || `${user.firstName || ""} ${user.lastName || ""}`}</strong></div>
          <div><small>Username</small><strong>@{user.username || "—"}</strong></div>
          <div><small>Email address</small><strong>{user.email || "—"}</strong></div>
          <div><small>Account status</small><strong className="account-status">Active</strong></div>
          <div><small>Member since</small><strong>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</strong></div>
        </div>
        <Link className="account-edit-link" to="/profile">Manage personal details →</Link>
      </section>}

      {(page === "/dashboard" || page === "/transfer") && <div className="card transfer-card" id="transfer">
        <div className="section-card-heading"><div><span className="eyebrow">QUICK ACTION</span><h3>Send money</h3></div><span className="round-icon">↗</span></div>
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
      </div>}

      {(page === "/dashboard" || page === "/transactions") && <div className="card history-card" id="history">
        <div className="row">
          <div><span className="eyebrow">YOUR ACTIVITY</span><h3>Transaction history</h3></div>
          <div className="history-tools">
            <input className="transaction-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transactions" aria-label="Search transactions" />
            <button className="ghost export-button" onClick={downloadStatement}>↓ Statement</button>
          </div>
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
      </div>}

      {showLogoutConfirm && (
        <div className="modal" role="presentation" onClick={() => setShowLogoutConfirm(false)}>
          <div className="card logout-confirm-card" role="dialog" aria-modal="true" aria-labelledby="logout-confirm-title" onClick={(event) => event.stopPropagation()}>
            <div className="logout-confirm-icon">↪</div>
            <h3 id="logout-confirm-title">Sign out of CipherBank?</h3>
            <p className="muted">Are you sure you want to sign out of your account?</p>
            <div className="row logout-confirm-actions">
              <button className="ghost" onClick={() => setShowLogoutConfirm(false)}>Stay logged in</button>
              <button onClick={logout}>Yes, sign out</button>
            </div>
          </div>
        </div>
      )}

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
      </main>
    </div>
  );
}
