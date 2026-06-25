"use client";

import { useState, useEffect } from "react";
import { useMasteryStore, PALETTE } from "@/lib/mastery-store";

type Props = { onClose: () => void };

export default function SettingsModal({ onClose }: Props) {
  const currentUser = useMasteryStore(s => (s.currentUserId ? s.users[s.currentUserId] : null));
  const rename = useMasteryStore(s => s.rename);
  const changePassword = useMasteryStore(s => s.changePassword);
  const changeColor = useMasteryStore(s => s.changeColor);
  const logout = useMasteryStore(s => s.logout);
  const authError = useMasteryStore(s => s.authError);
  const clearAuthError = useMasteryStore(s => s.clearAuthError);

  // Local form state
  const [displayName, setDisplayName] = useState(currentUser?.name || "");
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [renameOk, setRenameOk] = useState<string | null>(null);
  const [pwOk, setPwOk] = useState<string | null>(null);

  // Clear transient authError whenever modal opens
  useEffect(() => {
    clearAuthError();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!currentUser) return null;

  const onRename = (e: React.FormEvent) => {
    e.preventDefault();
    setRenameOk(null);
    if (rename(displayName)) {
      setRenameOk("Display name updated.");
    }
  };

  const onChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPwOk(null);
    if (newPw !== confirmPw) {
      setPwOk("New password and confirmation do not match.");
      return;
    }
    if (changePassword(oldPw, newPw)) {
      setPwOk("Password updated.");
      setOldPw("");
      setNewPw("");
      setConfirmPw("");
    }
  };

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: "8px 10px",
    borderRadius: 8,
    border: "0.5px solid var(--color-border-secondary)",
    background: "var(--color-background-secondary)",
    color: "var(--color-text-primary)",
    fontSize: 13,
    outline: "none",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 11,
    color: "var(--color-text-secondary)",
    marginBottom: 3,
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  };

  const sectionTitle: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 600,
    color: "var(--color-text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    marginBottom: 8,
  };

  const msgStyle = (ok: boolean): React.CSSProperties => ({
    fontSize: 11,
    color: ok ? "#3B6D11" : "#A03030",
    marginTop: 4,
  });

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--color-background-primary)",
          borderRadius: 16,
          border: "0.5px solid var(--color-border-tertiary)",
          width: "100%",
          maxWidth: 460,
          maxHeight: "86vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          fontFamily: "var(--font-sans)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "1rem 1.25rem",
            borderBottom: "0.5px solid var(--color-border-tertiary)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 99,
              background: currentUser.color,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 15,
              flexShrink: 0,
            }}
          >
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{currentUser.name}</div>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>
              @{currentUser.username} · Account settings
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "none",
              fontSize: 16,
              cursor: "pointer",
              color: "var(--color-text-secondary)",
              padding: 4,
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div
          style={{
            overflowY: "auto",
            flex: 1,
            padding: "1.1rem 1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "1.25rem",
          }}
        >
          {/* Rename */}
          <form onSubmit={onRename}>
            <div style={sectionTitle}>Display name</div>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                type="text"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder="Your display name"
                style={fieldStyle}
                minLength={1}
                maxLength={30}
              />
              <button
                type="submit"
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "none",
                  background: currentUser.color,
                  color: "#fff",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                Save
              </button>
            </div>
            {renameOk && <div style={msgStyle(true)}>{renameOk}</div>}
          </form>

          {/* Color */}
          <div>
            <div style={sectionTitle}>Avatar color</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {PALETTE.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => changeColor(c)}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    border: currentUser.color === c ? "2px solid var(--color-text-primary)" : "2px solid transparent",
                    background: c,
                    cursor: "pointer",
                    padding: 0,
                  }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          {/* Change password */}
          <form onSubmit={onChangePassword}>
            <div style={sectionTitle}>Change password</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div>
                <div style={labelStyle}>Current password</div>
                <input
                  type="password"
                  value={oldPw}
                  onChange={e => setOldPw(e.target.value)}
                  placeholder="••••••"
                  style={fieldStyle}
                  required
                  autoComplete="current-password"
                />
              </div>
              <div>
                <div style={labelStyle}>New password</div>
                <input
                  type="password"
                  value={newPw}
                  onChange={e => setNewPw(e.target.value)}
                  placeholder="At least 4 characters"
                  style={fieldStyle}
                  required
                  minLength={4}
                  autoComplete="new-password"
                />
              </div>
              <div>
                <div style={labelStyle}>Confirm new password</div>
                <input
                  type="password"
                  value={confirmPw}
                  onChange={e => setConfirmPw(e.target.value)}
                  placeholder="Re-enter new password"
                  style={fieldStyle}
                  required
                  minLength={4}
                  autoComplete="new-password"
                />
              </div>
              <button
                type="submit"
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "0.5px solid var(--color-border-secondary)",
                  background: "var(--color-background-secondary)",
                  color: "var(--color-text-primary)",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  alignSelf: "flex-start",
                }}
              >
                Update password
              </button>
              {pwOk && <div style={msgStyle(pwOk.includes("updated"))}>{pwOk}</div>}
              {authError && <div style={msgStyle(false)}>{authError}</div>}
            </div>
          </form>

          {/* Logout */}
          <div style={{ borderTop: "0.5px solid var(--color-border-tertiary)", paddingTop: 12 }}>
            <button
              onClick={() => {
                logout();
                onClose();
              }}
              style={{
                width: "100%",
                padding: "9px",
                borderRadius: 9,
                border: "0.5px solid #F5C2C2",
                background: "#FDEDED",
                color: "#A03030",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Sign out
            </button>
            <div style={{ fontSize: 10, color: "var(--color-text-tertiary)", textAlign: "center", marginTop: 6 }}>
              Your progress stays saved on this device. Sign back in anytime.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
