"use client";

import { useState } from "react";
import { useMasteryStore, PALETTE } from "@/lib/mastery-store";

const S = {
  card: {
    background: "var(--color-background-primary)",
    borderRadius: 16,
    border: "0.5px solid var(--color-border-tertiary)",
    padding: "1.5rem 1.5rem",
  } as const,
  label: {
    fontSize: 12,
    color: "var(--color-text-secondary)",
    marginBottom: 4,
  } as const,
  input: {
    width: "100%",
    padding: "9px 11px",
    borderRadius: 9,
    border: "0.5px solid var(--color-border-secondary)",
    background: "var(--color-background-secondary)",
    color: "var(--color-text-primary)",
    fontSize: 14,
    outline: "none",
  } as const,
  primaryBtn: {
    width: "100%",
    padding: "10px",
    borderRadius: 9,
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600,
    background: "var(--color-text-primary)",
    color: "var(--color-background-primary)",
  } as const,
  secondaryBtn: {
    width: "100%",
    padding: "10px",
    borderRadius: 9,
    border: "0.5px solid var(--color-border-secondary)",
    background: "transparent",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    color: "var(--color-text-secondary)",
  } as const,
};

export default function AuthScreen() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [color, setColor] = useState(PALETTE[0]);

  const { login, signup, authError, clearAuthError } = useMasteryStore();

  const switchMode = (m: "login" | "signup") => {
    setMode(m);
    clearAuthError();
    setPassword("");
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      login(username, password);
    } else {
      signup(username, password, color);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-background-tertiary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        fontFamily: "var(--font-sans)",
      }}
    >
      <div style={{ ...S.card, width: "100%", maxWidth: 400 }}>
        {/* Brand header */}
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              margin: "0 auto 10px",
              background: "linear-gradient(135deg, #185FA5 50%, #BA7517 50%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
            }}
          >
            🐍
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: "var(--color-text-primary)" }}>
            Python Mastery
          </div>
          <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 2 }}>
            1v1 Battle Mode · Sign in to track your progress
          </div>
        </div>

        {/* Mode toggle */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 4,
            padding: 3,
            background: "var(--color-background-secondary)",
            borderRadius: 10,
            marginBottom: 16,
          }}
        >
          {(["login", "signup"] as const).map(m => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              style={{
                padding: "7px",
                borderRadius: 7,
                border: "none",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                background: mode === m ? "var(--color-background-primary)" : "transparent",
                color: mode === m ? "var(--color-text-primary)" : "var(--color-text-secondary)",
                boxShadow: mode === m ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
                transition: "all 0.15s",
              }}
            >
              {m === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label style={S.label} htmlFor="auth-username">Username (your login id)</label>
            <input
              id="auth-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="e.g. pythonista_42"
              style={S.input}
              required
              minLength={3}
              maxLength={20}
            />
          </div>

          <div>
            <label style={S.label} htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="At least 4 characters"
              style={S.input}
              required
              minLength={4}
            />
          </div>

          {mode === "signup" && (
            <div>
              <label style={S.label}>Pick your avatar color</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {PALETTE.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      border: color === c ? "2px solid var(--color-text-primary)" : "2px solid transparent",
                      background: c,
                      cursor: "pointer",
                      padding: 0,
                    }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>
          )}

          {authError && (
            <div
              style={{
                background: "#FDEDED",
                color: "#A03030",
                border: "0.5px solid #F5C2C2",
                borderRadius: 8,
                padding: "8px 10px",
                fontSize: 12,
              }}
            >
              {authError}
            </div>
          )}

          <button type="submit" style={S.primaryBtn}>
            {mode === "login" ? "Sign in" : "Create account & start"}
          </button>
        </form>

        <div style={{ marginTop: 16, fontSize: 11, color: "var(--color-text-tertiary)", textAlign: "center", lineHeight: 1.5 }}>
          {mode === "login" ? (
            <>
              No account yet?{" "}
              <button
                onClick={() => switchMode("signup")}
                style={{ background: "none", border: "none", color: "#185FA5", cursor: "pointer", fontSize: 11, fontWeight: 600, padding: 0 }}
              >
                Create one →
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => switchMode("login")}
                style={{ background: "none", border: "none", color: "#185FA5", cursor: "pointer", fontSize: 11, fontWeight: 600, padding: 0 }}
              >
                Sign in →
              </button>
            </>
          )}
        </div>

        <div style={{ marginTop: 14, fontSize: 10, color: "var(--color-text-tertiary)", textAlign: "center", lineHeight: 1.5 }}>
          🔒 Accounts are stored locally in your browser (localStorage). Passwords are hashed before storage.
          This is a demo — do not reuse a real password.
        </div>
      </div>
    </div>
  );
}
