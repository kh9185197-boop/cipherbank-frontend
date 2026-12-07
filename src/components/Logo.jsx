import { Link } from "react-router-dom";

export default function Logo({ size = 36 }) {
  return (
    <Link to="/" className="cipherbank-brand" style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round">
        <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z" />
        <rect x="9" y="10" width="6" height="5" rx="1" fill="#3b82f6" />
        <path d="M10 10V8.5a2 2 0 014 0V10" />
      </svg>
      <span className="cipherbank-wordmark" style={{ fontSize: size * 0.6, fontWeight: 800 }}>CipherBank</span>
    </Link>
  );
}
