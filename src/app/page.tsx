"use client";

import { useState, useEffect, useMemo } from "react";
import {
  useMasteryStore,
  selectCurrentUser,
} from "@/lib/mastery-store";
import {
  curriculum,
  allSessions,
  totalLevels,
  totalSessions,
  totalHours,
  getStats,
  type FlatSession,
} from "@/lib/curriculum";
import AuthScreen from "@/components/auth-screen";
import SettingsModal from "@/components/settings-modal";

const S = {
  card: {
    background: "var(--color-background-primary)",
    borderRadius: 14,
    border: "0.5px solid var(--color-border-tertiary)",
    padding: "1rem 1.25rem",
  } as const,
  label: {
    fontSize: 12,
    color: "var(--color-text-secondary)",
    marginBottom: 2,
  } as const,
  sectionTitle: {
    fontSize: 12,
    fontWeight: 500,
    color: "var(--color-text-secondary)",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    marginBottom: 8,
  } as const,
};

export default function App() {
  const [tab, setTab] = useState<"dashboard" | "curriculum" | "battle">("dashboard");
  const [modal, setModal] = useState<FlatSession | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Zustand persist hydration guard — render nothing user-specific until
  // the persisted state has been reloaded from localStorage. This avoids
  // a flash of the auth screen on every reload.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    // zustand persist calls onRehydrateStorage after hydration; we can also
    // just check on mount since localStorage is sync on the client.
    setHydrated(true);
  }, []);

  const currentUser = useMasteryStore(selectCurrentUser);
  const users = useMasteryStore(s => s.users);
  const top2 = useMemo(() => {
    return Object.values(users)
      .map(u => ({ user: u, stats: getStats(u.progress) }))
      .sort((a, b) => b.stats.pct - a.stats.pct || b.stats.earnedLevels - a.stats.earnedLevels)
      .slice(0, 2);
  }, [users]);

  const toggleComplete = useMasteryStore(s => s.toggleComplete);
  const setLevel = useMasteryStore(s => s.setLevel);
  const setReviewCheck = useMasteryStore(s => s.setReviewCheck);

  // ── Hydration / auth gate ──
  if (!hydrated) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--color-background-tertiary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-sans)",
          color: "var(--color-text-secondary)",
          fontSize: 13,
        }}
      >
        Loading…
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen />;
  }

  const currentProgress = currentUser.progress;
  const stats = getStats(currentProgress);
  const nextSession = allSessions.find(s => !currentProgress[s.id]?.completed);

  // Opponent for the dashboard "lead over opponent" tile = the top user
  // that isn't the current user.
  const opponent = top2.find(t => t.user.id !== currentUser.id) || null;
  const leadPct = opponent ? stats.pct - opponent.stats.pct : stats.pct;

  return (
    <div
      style={{
        fontFamily: "var(--font-sans)",
        color: "var(--color-text-primary)",
        background: "var(--color-background-tertiary)",
        minHeight: "100vh",
        paddingBottom: "2rem",
      }}
    >
      {/* Nav */}
      <div
        style={{
          background: "var(--color-background-primary)",
          borderBottom: "0.5px solid var(--color-border-tertiary)",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            maxWidth: 780,
            margin: "0 auto",
            padding: "0 1.25rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 52,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: "linear-gradient(135deg, #185FA5 50%, #BA7517 50%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 15,
              }}
            >
              🐍
            </div>
            <div>
              <div style={{ fontWeight: 500, fontSize: 14, lineHeight: 1.2 }}>Python Mastery</div>
              <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>1v1 Battle Mode</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            {/* Tabs */}
            {(["dashboard", "curriculum", "battle"] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: "5px 13px",
                  borderRadius: 7,
                  fontSize: 13,
                  fontWeight: 500,
                  border: "none",
                  cursor: "pointer",
                  background: tab === t ? "var(--color-text-primary)" : "transparent",
                  color: tab === t ? "var(--color-background-primary)" : "var(--color-text-secondary)",
                }}
              >
                {t === "battle" ? "⚔️ Battle" : t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}

            <div style={{ width: 1, height: 20, background: "var(--color-border-tertiary)", margin: "0 4px" }} />

            {/* Current user avatar — opens settings */}
            <button
              onClick={() => setShowSettings(true)}
              title={`${currentUser.name} · settings`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "3px 10px 3px 4px",
                borderRadius: 99,
                border: "0.5px solid var(--color-border-tertiary)",
                background: "var(--color-background-secondary)",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 99,
                  background: currentUser.color,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text-primary)" }}>
                {currentUser.name}
              </span>
              <span style={{ fontSize: 10, color: "var(--color-text-tertiary)" }}>⚙</span>
            </button>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: 780,
          margin: "0 auto",
          padding: "1rem 1.25rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.875rem",
        }}
      >
        {/* ── DASHBOARD ── */}
        {tab === "dashboard" && (
          <>
            <div style={S.card}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: 99, background: currentUser.color }} />
                <div style={{ fontSize: 16, fontWeight: 600 }}>{currentUser.name}'s Dashboard</div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  marginBottom: 10,
                }}
              >
                <div>
                  <div style={S.label}>Overall mastery</div>
                  <div style={{ fontSize: 40, fontWeight: 500, lineHeight: 1, color: currentUser.color }}>
                    {stats.pct}
                    <span style={{ fontSize: 20, color: "var(--color-text-secondary)" }}>%</span>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={S.label}>Sessions done</div>
                  <div style={{ fontSize: 28, fontWeight: 500, lineHeight: 1 }}>
                    {stats.done}
                    <span style={{ fontSize: 16, color: "var(--color-text-secondary)" }}>/{totalSessions}</span>
                  </div>
                </div>
              </div>

              <div
                style={{
                  height: 6,
                  borderRadius: 99,
                  background: "var(--color-background-secondary)",
                  overflow: "hidden",
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${stats.pct}%`,
                    background: currentUser.color,
                    borderRadius: 99,
                    transition: "width 0.4s ease",
                  }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                {[
                  {
                    label: "Levels earned",
                    val: `${stats.earnedLevels}/${totalLevels}`,
                    sub: `${Math.round((stats.earnedLevels / totalLevels) * 100)}% mastered`,
                  },
                  {
                    label: "Study hours",
                    val: `${stats.done * 2}h`,
                    sub: `of ${totalHours} hours total`,
                  },
                  {
                    label: "Lead over opponent",
                    val: opponent ? `${leadPct >= 0 ? "+" : ""}${leadPct}%` : "—",
                    sub: opponent ? `vs ${opponent.user.name}` : "no opponent yet",
                  },
                ].map((m, i) => (
                  <div
                    key={i}
                    style={{
                      background: "var(--color-background-secondary)",
                      borderRadius: 9,
                      padding: "8px 10px",
                    }}
                  >
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginBottom: 3 }}>
                      {m.label}
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 500 }}>{m.val}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{m.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Week progress */}
            <div style={S.card}>
              <div style={{ ...S.sectionTitle, marginBottom: 10 }}>Week-by-week progress</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {curriculum.map(w => {
                  const wDone = w.sessions.filter(s => currentProgress[s.id]?.completed).length;
                  const wPct = Math.round((wDone / w.sessions.length) * 100);
                  return (
                    <div
                      key={w.week}
                      style={{
                        borderRadius: 10,
                        border: "0.5px solid var(--color-border-tertiary)",
                        padding: "10px 12px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <div
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 7,
                            background: w.lightColor,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 11,
                            fontWeight: 500,
                            color: w.color,
                            flexShrink: 0,
                          }}
                        >
                          W{w.week}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 500,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {w.topic}
                          </div>
                          <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{w.tag}</div>
                        </div>
                      </div>
                      <div
                        style={{
                          height: 4,
                          borderRadius: 99,
                          background: "var(--color-background-secondary)",
                          overflow: "hidden",
                          marginBottom: 5,
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${wPct}%`,
                            background: w.color,
                            borderRadius: 99,
                            transition: "width 0.4s",
                          }}
                        />
                      </div>
                      <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>
                        {wDone}/{w.sessions.length} sessions · {wPct}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Next up */}
            {nextSession ? (
              <div style={S.card}>
                <div style={{ ...S.sectionTitle, marginBottom: 8 }}>Up next</div>
                <div
                  onClick={() => setModal(nextSession)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: `1.5px solid ${nextSession.weekColor}33`,
                    background: nextSession.weekLight + "44",
                    cursor: "pointer",
                  }}
                >
                  <span style={{ fontSize: 24 }}>{nextSession.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: nextSession.weekColor, fontWeight: 500, marginBottom: 1 }}>
                      Week {nextSession.week} · {nextSession.weekTag}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{nextSession.title}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 1 }}>
                      {nextSession.duration} · 15-min review · 5 levels
                    </div>
                  </div>
                  <span style={{ color: nextSession.weekColor, fontSize: 18 }}>→</span>
                </div>
              </div>
            ) : (
              <div
                style={{
                  ...S.card,
                  background: "#EAF3DE",
                  border: "0.5px solid #97C459",
                  textAlign: "center",
                  padding: "1.25rem",
                }}
              >
                <div style={{ fontSize: 28, marginBottom: 6 }}>🎉</div>
                <div style={{ fontSize: 16, fontWeight: 500, color: "#3B6D11" }}>Python Mastery Complete!</div>
                <div style={{ fontSize: 13, color: "#639922", marginTop: 3 }}>
                  Check the Battle tab to see the leaderboard!
                </div>
              </div>
            )}
          </>
        )}

        {/* ── CURRICULUM ── */}
        {tab === "curriculum" &&
          curriculum.map(week => (
            <div key={week.week} style={S.card}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 10,
                  paddingBottom: 10,
                  borderBottom: "0.5px solid var(--color-border-tertiary)",
                }}
              >
                <div
                  style={{
                    background: week.lightColor,
                    color: week.color,
                    padding: "2px 9px",
                    borderRadius: 99,
                    fontSize: 11,
                    fontWeight: 500,
                  }}
                >
                  {week.tag}
                </div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>
                  Week {week.week}: {week.topic}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {week.sessions.map(s => {
                  const p = currentProgress[s.id] || { completed: false, level: 0 };
                  return (
                    <div
                      key={s.id}
                      onClick={() =>
                        setModal({
                          ...s,
                          weekColor: week.color,
                          weekLight: week.lightColor,
                          weekTag: week.tag,
                          weekTopic: week.topic,
                          week: week.week,
                        })
                      }
                      style={{
                        borderRadius: 10,
                        border: `0.5px solid ${p.completed ? week.color + "66" : "var(--color-border-tertiary)"}`,
                        background: p.completed ? week.lightColor + "44" : "var(--color-background-secondary)",
                        padding: "10px 12px",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <button
                          onClick={e => {
                            e.stopPropagation();
                            toggleComplete(s.id);
                          }}
                          style={{
                            border: "none",
                            background: "none",
                            padding: 0,
                            cursor: "pointer",
                            flexShrink: 0,
                          }}
                        >
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: 99,
                              border: `2px solid ${p.completed ? week.color : "var(--color-border-secondary)"}`,
                              background: p.completed ? week.color : "transparent",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {p.completed && <span style={{ color: "#fff", fontSize: 10 }}>✓</span>}
                          </div>
                        </button>
                        <span style={{ fontSize: 18 }}>{s.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{s.title}</div>
                          <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>
                            {s.duration} · Level {p.level}/5
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 4 }}>
                          {[1, 2, 3, 4, 5].map(l => (
                            <button
                              key={l}
                              onClick={e => {
                                e.stopPropagation();
                                setLevel(s.id, l);
                              }}
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: 5,
                                border: "none",
                                cursor: "pointer",
                                fontSize: 10,
                                fontWeight: 500,
                                background: p.level >= l ? week.color : "var(--color-background-primary)",
                                color: p.level >= l ? "#fff" : "var(--color-text-secondary)",
                                outline: `0.5px solid ${p.level >= l ? "transparent" : "var(--color-border-tertiary)"}`,
                              }}
                            >
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

        {/* ── BATTLE TAB ── */}
        {tab === "battle" && (
          <>
            <div
              style={{
                ...S.card,
                background: "linear-gradient(135deg, #185FA511 0%, #BA751711 100%)",
                border: "1px solid var(--color-border-secondary)",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Head to Head</div>
                <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                  {top2.length === 2
                    ? "First to 100% mastery wins the Python crown"
                    : top2.length === 1
                    ? "Sign up a second account to start the battle"
                    : "No players yet — sign up to begin"}
                </div>
              </div>

              {top2.length >= 1 && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: top2.length === 2 ? "1fr auto 1fr" : "1fr",
                    gap: 16,
                    alignItems: "center",
                  }}
                >
                  {/* Player 1 (top of leaderboard) */}
                  <PlayerCard
                    user={top2[0].user}
                    stats={top2[0].stats}
                    isCurrentUser={top2[0].user.id === currentUser.id}
                  />

                  {top2.length === 2 && (
                    <>
                      {/* VS */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        <div style={{ fontSize: 24, fontWeight: 800, color: "var(--color-text-tertiary)" }}>
                          VS
                        </div>
                        {top2[0].stats.pct > top2[1].stats.pct && (
                          <span
                            style={{
                              background: top2[0].user.color,
                              color: "#fff",
                              fontSize: 10,
                              padding: "2px 8px",
                              borderRadius: 99,
                              fontWeight: 600,
                            }}
                          >
                            LEADING
                          </span>
                        )}
                        {top2[0].stats.pct === top2[1].stats.pct && (
                          <span
                            style={{
                              background: "var(--color-background-secondary)",
                              color: "var(--color-text-secondary)",
                              fontSize: 10,
                              padding: "2px 8px",
                              borderRadius: 99,
                              fontWeight: 600,
                            }}
                          >
                            TIED
                          </span>
                        )}
                        {top2[0].stats.pct < top2[1].stats.pct && (
                          <span
                            style={{
                              background: top2[1].user.color,
                              color: "#fff",
                              fontSize: 10,
                              padding: "2px 8px",
                              borderRadius: 99,
                              fontWeight: 600,
                            }}
                          >
                            BEHIND
                          </span>
                        )}
                      </div>

                      {/* Player 2 */}
                      <PlayerCard
                        user={top2[1].user}
                        stats={top2[1].stats}
                        isCurrentUser={top2[1].user.id === currentUser.id}
                      />
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Leaderboard — shows all users, not just top 2 */}
            <div style={S.card}>
              <div style={{ ...S.sectionTitle, marginBottom: 10 }}>Full Leaderboard</div>
              <Leaderboard />
            </div>

            {/* Weekly Breakdown Race (only if 2+ players) */}
            {top2.length === 2 && (
              <div style={S.card}>
                <div style={{ ...S.sectionTitle, marginBottom: 12 }}>Weekly Race Breakdown</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {curriculum.map(w => {
                    const p1 = top2[0].user;
                    const p2 = top2[1].user;
                    const p1Done = w.sessions.filter(s => p1.progress[s.id]?.completed).length;
                    const p2Done = w.sessions.filter(s => p2.progress[s.id]?.completed).length;
                    const p1Lvl = w.sessions.reduce((a, s) => a + (p1.progress[s.id]?.level || 0), 0);
                    const p2Lvl = w.sessions.reduce((a, s) => a + (p2.progress[s.id]?.level || 0), 0);

                    return (
                      <div key={w.week} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 13,
                            fontWeight: 500,
                          }}
                        >
                          <span style={{ color: w.color }}>
                            Week {w.week}: {w.topic}
                          </span>
                          <span style={{ color: "var(--color-text-secondary)", fontSize: 12 }}>{w.tag}</span>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: 4, paddingLeft: 8 }}>
                          <RaceRow name={p1.name} color={p1.color} done={p1Done} lvl={p1Lvl} isSelf={p1.id === currentUser.id} />
                          <RaceRow name={p2.name} color={p2.color} done={p2Done} lvl={p2Lvl} isSelf={p2.id === currentUser.id} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── SESSION MODAL ── */}
      {modal && (
        <div
          onClick={() => setModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.35)",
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
              maxWidth: 520,
              maxHeight: "82vh",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "1rem 1.25rem",
                borderBottom: "0.5px solid var(--color-border-tertiary)",
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
              }}
            >
              <span style={{ fontSize: 26 }}>{modal.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: modal.weekColor, fontWeight: 500, marginBottom: 2 }}>
                  Week {modal.week} · {modal.weekTag}
                </div>
                <div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.3 }}>{modal.title}</div>
                <div style={{ fontSize: 11, color: "var(--color-text-secondary)", marginTop: 1 }}>
                  {modal.duration} session · 15-min review · 5 levels
                </div>
              </div>
              <button
                onClick={() => setModal(null)}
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

            <div
              style={{
                overflowY: "auto",
                flex: 1,
                padding: "1rem 1.25rem",
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
              }}
            >
              <div>
                <div style={S.sectionTitle}>Learning resources</div>
                {modal.resources.map((r, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "6px 0",
                      borderBottom: "0.5px solid var(--color-border-tertiary)",
                      fontSize: 13,
                    }}
                  >
                    <span style={{ color: modal.weekColor, fontWeight: 500 }}>→</span> {r}
                  </div>
                ))}
              </div>

              <div>
                <div style={S.sectionTitle}>15-minute review checklist</div>
                {modal.review.map((item, i) => {
                  const key = `${modal.id}-r${i}`;
                  const isChecked = !!currentUser.reviewChecks[key];
                  return (
                    <label
                      key={i}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 9,
                        padding: "6px 0",
                        cursor: "pointer",
                        fontSize: 13,
                        borderBottom: "0.5px solid var(--color-border-tertiary)",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => setReviewCheck(key, !isChecked)}
                        style={{ marginTop: 2, accentColor: modal.weekColor }}
                      />
                      <span
                        style={{
                          color: isChecked ? "var(--color-text-secondary)" : "var(--color-text-primary)",
                          textDecoration: isChecked ? "line-through" : "none",
                        }}
                      >
                        {item}
                      </span>
                    </label>
                  );
                })}
              </div>

              <div>
                <div style={S.sectionTitle}>5 difficulty levels — click to mark reached</div>
                {modal.levels.map(lv => {
                  const reached = (currentProgress[modal.id]?.level || 0) >= lv.l;
                  return (
                    <div
                      key={lv.l}
                      onClick={() => setLevel(modal.id, lv.l)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "8px 10px",
                        marginBottom: 5,
                        borderRadius: 9,
                        border: `0.5px solid ${reached ? modal.weekColor + "88" : "var(--color-border-tertiary)"}`,
                        background: reached ? modal.weekLight + "55" : "var(--color-background-secondary)",
                        cursor: "pointer",
                      }}
                    >
                      <div
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 7,
                          background: reached ? modal.weekColor : "var(--color-background-primary)",
                          border: `0.5px solid ${reached ? "transparent" : "var(--color-border-tertiary)"}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 11,
                          fontWeight: 500,
                          color: reached ? "#fff" : "var(--color-text-secondary)",
                          flexShrink: 0,
                        }}
                      >
                        {lv.l}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{lv.title}</div>
                        <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{lv.goal}</div>
                      </div>
                      {reached && (
                        <span style={{ marginLeft: "auto", color: modal.weekColor, fontSize: 13 }}>✓</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                padding: "0.875rem 1.25rem",
                borderTop: "0.5px solid var(--color-border-tertiary)",
                display: "flex",
                gap: 8,
              }}
            >
              <button
                onClick={() => {
                  toggleComplete(modal.id);
                  setModal(null);
                }}
                style={{
                  flex: 1,
                  padding: "9px",
                  borderRadius: 9,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 500,
                  background: currentProgress[modal.id]?.completed ? "#EAF3DE" : modal.weekColor,
                  color: currentProgress[modal.id]?.completed ? "#3B6D11" : "#fff",
                }}
              >
                {currentProgress[modal.id]?.completed ? "✓ Marked complete" : "Mark as complete"}
              </button>
              <button
                onClick={() => setModal(null)}
                style={{
                  padding: "9px 18px",
                  borderRadius: 9,
                  border: "0.5px solid var(--color-border-tertiary)",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: 13,
                  color: "var(--color-text-secondary)",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SETTINGS MODAL ── */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
}

// ── Subcomponents for Battle tab ────────────────────────────────────────────

function PlayerCard({
  user,
  stats,
  isCurrentUser,
}: {
  user: { id: string; name: string; color: string; username: string };
  stats: { pct: number; done: number; earnedLevels: number };
  isCurrentUser: boolean;
}) {
  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 99,
          background: user.color,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 20,
          margin: "0 auto 8px",
          fontWeight: 700,
        }}
      >
        {user.name.charAt(0).toUpperCase()}
      </div>
      <div style={{ fontWeight: 600, fontSize: 15 }}>
        {user.name}
        {isCurrentUser && (
          <span style={{ fontSize: 10, color: "var(--color-text-tertiary)", fontWeight: 500, marginLeft: 4 }}>
            (you)
          </span>
        )}
      </div>
      <div style={{ fontSize: 32, fontWeight: 700, color: user.color, margin: "4px 0" }}>{stats.pct}%</div>
      <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 8 }}>
        {stats.done} sessions · {stats.earnedLevels} levels
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 99,
          background: "var(--color-background-secondary)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${stats.pct}%`,
            background: user.color,
            borderRadius: 99,
          }}
        />
      </div>
    </div>
  );
}

function RaceRow({
  name,
  color,
  done,
  lvl,
  isSelf,
}: {
  name: string;
  color: string;
  done: number;
  lvl: number;
  isSelf: boolean;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div
        style={{
          width: 60,
          fontSize: 11,
          color,
          fontWeight: 600,
          textAlign: "right",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {name}
        {isSelf && " (you)"}
      </div>
      <div
        style={{
          flex: 1,
          height: 8,
          borderRadius: 99,
          background: "var(--color-background-secondary)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            height: "100%",
            width: `${(done / 2) * 100}%`,
            background: color,
            borderRadius: 99,
          }}
        />
      </div>
      <div style={{ width: 70, fontSize: 11, color: "var(--color-text-secondary)" }}>{done}/2 · Lvl {lvl}</div>
    </div>
  );
}

function Leaderboard() {
  const users = useMasteryStore(s => s.users);
  const currentUserId = useMasteryStore(s => s.currentUserId);

  const ranked = Object.values(users)
    .map(u => ({ user: u, stats: getStats(u.progress) }))
    .sort((a, b) => b.stats.pct - a.stats.pct || b.stats.earnedLevels - a.stats.earnedLevels);

  if (ranked.length === 0) {
    return <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>No players yet.</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {ranked.map((r, i) => (
        <div
          key={r.user.id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 10px",
            borderRadius: 9,
            background:
              r.user.id === currentUserId ? r.user.color + "11" : "var(--color-background-secondary)",
            border: `0.5px solid ${r.user.id === currentUserId ? r.user.color + "44" : "transparent"}`,
          }}
        >
          <div
            style={{
              width: 22,
              fontSize: 11,
              fontWeight: 700,
              color: "var(--color-text-secondary)",
              textAlign: "center",
              flexShrink: 0,
            }}
          >
            {i + 1}
          </div>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 99,
              background: r.user.color,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 12,
              flexShrink: 0,
            }}
          >
            {r.user.name.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {r.user.name}
              {r.user.id === currentUserId && (
                <span style={{ fontSize: 10, color: "var(--color-text-tertiary)", fontWeight: 500, marginLeft: 4 }}>
                  (you)
                </span>
              )}
            </div>
            <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>
              @{r.user.username} · {r.stats.done}/{totalSessions} sessions · {r.stats.earnedLevels}/{totalLevels} levels
            </div>
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, color: r.user.color }}>{r.stats.pct}%</div>
        </div>
      ))}
    </div>
  );
}
