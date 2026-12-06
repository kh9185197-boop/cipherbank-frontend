import { useState } from "react";

export default function PasswordInput({ name, value, onChange, placeholder, numeric }) {
  const [show, setShow] = useState(false);

  return (
    <div className="pw">
      <input
        name={name}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        inputMode={numeric ? "numeric" : undefined}
        maxLength={numeric ? 4 : undefined}
      />
      <button type="button" className="eye" onClick={() => setShow(!show)} aria-label="Show or hide">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
          {!show && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </div>
  );
}
