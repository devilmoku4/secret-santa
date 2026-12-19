"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
function ScratchCard({ onReveal, busy }) {
  const canvasRef = useRef(null),
    drawing = useRef(false),
    last = useRef(0),
    checked = useRef(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect(),
      dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, "#e5c66e");
    grad.addColorStop(0.5, "#b68a34");
    grad.addColorStop(1, "#f4df9b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "#5c421b";
    ctx.font = "600 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText("SCRATCH TO REVEAL", rect.width / 2, rect.height / 2 - 3);
    ctx.font = "12px Arial";
    ctx.fillText(
      "✦  YOUR SECRET SANTA PERSON  ✦",
      rect.width / 2,
      rect.height / 2 + 22,
    );
  }, []);
  const scratch = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || busy || checked.current) return;
    const rect = canvas.getBoundingClientRect(),
      ctx = canvas.getContext("2d");
    const point = e.touches?.[0] || e;
    const x = point.clientX - rect.left,
      y = point.clientY - rect.top;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 23, 0, Math.PI * 2);
    ctx.fill();
    last.current++;
    if (last.current % 5 === 0) {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let clear = 0;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 30) clear++;
      const ratio = clear / (pixels.length / 4);
      setProgress(ratio);
      if (ratio > 0.38 && !checked.current) {
        checked.current = true;
        onReveal();
      }
    }
  };
  return (
    <div className="scratch-wrap">
      <div className="scratch-under">
        <div className="gift-icon">🎁</div>
        <b>Your Secret Santa person</b>
        <span>Make their Christmas special.</span>
      </div>
      <canvas
        ref={canvasRef}
        className="scratch-canvas"
        onPointerDown={(e) => {
          drawing.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          scratch(e);
        }}
        onPointerMove={(e) => {
          if (drawing.current) scratch(e);
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)}
      />
      <div className="scratch-hint">
        {busy
          ? "Revealing your surprise…"
          : "Use your finger or mouse to scratch"}
      </div>
    </div>
  );
}
export default function PlayPage() {
  const [user, setUser] = useState(null),
    [ready, setReady] = useState(false),
    [revealed, setRevealed] = useState(false),
    [recipient, setRecipient] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const router = useRouter();
  const load = useCallback(async () => {
    const me = await fetch("/api/auth/me").then((r) => r.json());
    if (me.user?.role !== "player") {
      router.replace("/login");
      return;
    }
    setUser(me.user);
    const r = await fetch("/api/secret-santa/reveal");
    const d = await r.json();
    if (!r.ok) throw Error(d.error);
    setReady(d.ready);
    setRevealed(!!d.revealed);
    if (d.revealed) setRecipient(d.recipientName);
  }, [router]);
  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [load]);
  async function reveal() {
    setBusy(true);
    try {
      const r = await fetch("/api/secret-santa/reveal", { method: "POST" });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      setRecipient(d.recipientName);
      setRevealed(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }
  if (!user)
    return (
      <main className="play-page">
        <div className="play-card">Loading your Christmas surprise…</div>
      </main>
    );
  return (
    <main className="play-page">
      <header className="play-top">
        <Link className="brand" href="/">
          ✦ Santa’s Secret
        </Link>
        <button className="plain-button" onClick={logout}>
          Log out
        </button>
      </header>
      <section className="play-content">
        <div className="eyebrow">A SECRET JUST FOR YOU</div>
        <h1>
          Hi, {user.name.split(" ")[0]}.<br />
          <em>Let the magic begin.</em>
        </h1>
        {error && <div className="error-msg">{error}</div>}
        {!ready ? (
          <div className="play-card waiting">
            <div className="big-gift">🎄</div>
            <h2>Your surprise is being prepared.</h2>
            <p>
              Your host has not started the Secret Santa draw yet. Come back a
              little later.
            </p>
          </div>
        ) : !revealed ? (
          <>
            <p className="intro">
              A name is waiting beneath the golden frost. Scratch the card to
              discover who you will make happy this Christmas.
            </p>
            <ScratchCard onReveal={reveal} busy={busy} />
          </>
        ) : (
          <div className="play-card revealed-card">
            <div className="confetti-text">
              ✦ &nbsp; YOUR SECRET SANTA PERSON &nbsp; ✦
            </div>
            <div className="big-gift">🎁</div>
            <p>You are giving a gift to</p>
            <h2>{recipient}</h2>
            <div className="gold-line" />
            <p className="wish">Now make their Christmas magical.</p>
            <small>
              Your assignment is saved. You will see this same name whenever you
              log in.
            </small>
          </div>
        )}
      </section>
      <footer className="play-footer">
        Keep the secret. Share the joy. <span>✦</span>
      </footer>
    </main>
  );
}
