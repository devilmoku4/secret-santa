"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
export default function AdminPage() {
  const [user, setUser] = useState(null),
    [players, setPlayers] = useState([]),
    [drawn, setDrawn] = useState(false),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [newKey, setNewKey] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const router = useRouter();
  async function load() {
    const me = await fetch("/api/auth/me").then((r) => r.json());
    if (me.user?.role !== "admin") return setUser(false);
    setUser(me.user);
    const d = await fetch("/api/admin/players").then((r) => r.json());
    if (d.error) throw Error(d.error);
    setPlayers(d.players);
    setDrawn(d.drawCompleted);
  }
  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);
  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: e.target.email.value,
          password: e.target.password.value,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function add(e) {
    e.preventDefault();
    setError("");
    setNewKey(null);
    const r = await fetch("/api/admin/players", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const d = await r.json();
    if (!r.ok) return setError(d.error);
    setNewKey({ name: d.player.name, email: d.player.email, key: d.accessKey });
    setName("");
    setEmail("");
    await load();
  }
  async function draw() {
    if (!confirm("Start the Secret Santa draw? This cannot be undone.")) return;
    setBusy(true);
    setError("");
    const r = await fetch("/api/admin/draw", { method: "POST" });
    const d = await r.json();
    if (!r.ok) setError(d.error);
    else await load();
    setBusy(false);
  }
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }
  if (user === null)
    return (
      <main className="auth-page">
        <div className="auth-card">Loading host access…</div>
      </main>
    );
  if (user === false)
    return (
      <main className="auth-page">
        <a className="brand" href="/">
          ✦ Santa’s Secret
        </a>
        <form className="auth-card" onSubmit={login}>
          <div className="eyebrow">HOST ACCESS ONLY</div>
          <h1>
            Admin <em>sign in.</em>
          </h1>
          <p>Sign in with the predefined host credentials.</p>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Password
            <input name="password" type="password" required />
          </label>
          {error && <div className="error-msg">{error}</div>}
          <button className="gold-button full" disabled={busy}>
            Sign in →
          </button>
        </form>
      </main>
    );
  return (
    <main className="admin-page">
      <header className="admin-top">
        <a className="brand" href="/">
          ✦ Santa’s Secret
        </a>
        <div>
          <span>Host workspace</span>
          <button onClick={logout} className="plain-button">
            Log out
          </button>
        </div>
      </header>
      <section className="admin-wrap">
        <div className="admin-heading">
          <div className="eyebrow">THE SECRET SANTA HOST</div>
          <h1>
            Player <em>list.</em>
          </h1>
          <p>
            Add the people taking part. Their access details are shared with
            them manually.
          </p>
        </div>
        <div className="admin-columns">
          <form className="admin-panel" onSubmit={add}>
            <h2>Add a player</h2>
            <label>
              Full name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                placeholder="Player name"
                disabled={drawn}
              />
            </label>
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="player@example.com"
                disabled={drawn}
              />
            </label>
            <button className="gold-button full" disabled={drawn}>
              ＋ Add player
            </button>
            {newKey && (
              <div className="key-card">
                <small>
                  SHARE THESE DETAILS WITH {newKey.name.toUpperCase()}
                </small>
                <b>{newKey.key}</b>
                <span>{newKey.email}</span>
                <button
                  type="button"
                  className="plain-button"
                  onClick={() =>
                    navigator.clipboard.writeText(
                      `Email: ${newKey.email}\nAccess key: ${newKey.key}`,
                    )
                  }
                >
                  Copy access details
                </button>
                <small>
                  This key is shown once. Save it before closing this page.
                </small>
              </div>
            )}
          </form>
          <section className="admin-panel">
            <div className="panel-head">
              <div>
                <h2>
                  Players <span className="count">{players.length}</span>
                </h2>
                <p>Players included in the Secret Santa draw.</p>
              </div>
              <span className={drawn ? "status-done" : "status-pending"}>
                {drawn ? "Draw completed" : "Not drawn yet"}
              </span>
            </div>
            <div className="player-list">
              {players.map((p) => (
                <div className="player-row" key={p._id}>
                  <div className="avatar">
                    {p.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <b>{p.name}</b>
                    <span>{p.email}</span>
                  </div>
                  <span className={p.isActive ? "active-dot" : "inactive-dot"}>
                    {p.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              ))}
              {!players.length && (
                <div className="empty-state">No players added yet.</div>
              )}
            </div>
            <button
              className="gold-button full draw-button"
              onClick={draw}
              disabled={
                drawn || players.filter((p) => p.isActive).length < 2 || busy
              }
            >
              {drawn
                ? "Secret Santa draw is complete"
                : "Start Secret Santa draw →"}
            </button>
            <small className="privacy-note">
              The host can see the player list and draw status, but never the
              individual assignments.
            </small>
          </section>
        </div>
        {error && <div className="error-msg admin-error">{error}</div>}
      </section>
    </main>
  );
}
