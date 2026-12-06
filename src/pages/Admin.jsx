import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { naira } from "../api";
import Logo from "../components/Logo";

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const u = await api.get("/admin/users");
      const t = await api.get("/admin/transactions");
      setUsers(u.data);
      setTransactions(t.data);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot load data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="container">
      <div className="row" style={{ marginBottom: 20 }}>
        <Logo />
        <Link className="link" to="/dashboard">Back to dashboard</Link>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="card">
        <h3>All users ({users.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Username</th><th>Email</th><th>Account</th><th>Balance</th><th>Role</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.accountNumber}</td>
                  <td>{naira(u.balance)}</td>
                  <td>{u.role}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>All transactions</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Reference</th><th>Type</th><th>From</th><th>To</th><th>Amount</th></tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td>{new Date(t.createdAt).toLocaleString()}</td>
                  <td>{t.reference}</td>
                  <td>{t.type}</td>
                  <td>{t.from}</td>
                  <td>{t.to}</td>
                  <td>{naira(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
