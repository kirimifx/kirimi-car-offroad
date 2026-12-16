"use client";
import { useRef, useState, useEffect } from "react";
export default function Home() {
  const canvasRef = useRef<any>(null);
  const [started, setStarted] = useState(false);
  const [onFoot, setOnFoot] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [health, setHealth] = useState(100);
  const [stars, setStars] = useState(0);
  const [mission, setMission] = useState("Mission 1: Steal a car and go to YELLOW marker");
  const [msg, setMsg] = useState("Welcome to San Kirimi");
  const car = useRef({ x: 1000, y: 1000, angle: 0, speed: 0, color: "#e11d48" });
  const player = useRef({ x: 1000, y: 1050, angle: 0, speed: 0 });
  const keys = useRef({ up: false, down: false, left: false, right: false });
  const joy = useRef({ x: 0, y: 0 });
  const cars = useRef(Array.from({ length: 8 }, (_, i) => ({ x: 600 + i * 180, y: 600 + (i % 3) * 400, angle: 0, color: ["#22c55e", "#eab308", "#3b82f6", "#a855f7", "#fff", "#f97316", "#14b8a6", "#ef4444"][i] })));
  const peds = useRef(Array.from({ length: 14 }, (_, i) => ({ x: 300 + i * 130, y: 400 + (i % 4) * 350, dx: (i % 2 ? 1 : -1) * 0.5, dy: 0.3, alive: true })));
  const cops = useRef([{ x: 200, y: 200, angle: 0 }]);
  const marker = useRef({ x: 1600, y: 1600 });
  const missionStep = useRef(0);
  useEffect(() => {
    const kd = (e: any) => { if (["ArrowUp", "w"].includes(e.key)) keys.current.up = true; if (["ArrowDown", "s"].includes(e.key)) keys.current.down = true; if (["ArrowLeft", "a"].includes(e.key)) keys.current.left = true; if (["ArrowRight", "d"].includes(e.key)) keys.current.right = true; };
    const ku = (e: any) => { if (["ArrowUp", "w"].includes(e.key)) keys.current.up = false; if (["ArrowDown", "s"].includes(e.key)) keys.current.down = false; if (["ArrowLeft", "a"].includes(e.key)) keys.current.left = false; if (["ArrowRight", "d"].includes(e.key)) keys.current.right = false; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
  }, []);
  useEffect(() => {
    if (!started) return;
    let raf: number; const cv = canvasRef.current; const ctx = cv.getContext("2d");
    const loop = () => {
      const c = car.current, p = player.current;
      let acc = -joy.current.y, turn = joy.current.x;
      if (keys.current.up) acc = 1; if (keys.current.down) acc = -0.6; if (keys.current.left) turn = -1; if (keys.current.right) turn = 1;
      if (!onFoot) {
        c.speed += acc * 0.4; c.speed *= 0.98; if (c.speed > 11) c.speed = 11; if (c.speed < -3) c.speed = -3;
        c.angle += turn * 0.07 * (c.speed / 6); c.x += Math.sin(c.angle) * c.speed; c.y -= Math.cos(c.angle) * c.speed;
        p.x = c.x; p.y = c.y; p.angle = c.angle;
        setSpeed(Math.round(Math.abs(c.speed) * 18));
      } else {
        p.speed = acc * 2.2; p.angle += turn * 0.08; p.x += Math.sin(p.angle) * p.speed; p.y -= Math.cos(p.angle) * p.speed; setSpeed(Math.round(Math.abs(p.speed) * 10));
      }
      if (c.x < 0) c.x = 0; if (c.x > 2000) c.x = 2000; if (c.y < 0) c.y = 0; if (c.y > 2000) c.y = 2000;
      if (p.x < 0) p.x = 0; if (p.x > 2000) p.x = 2000; if (p.y < 0) p.y = 0; if (p.y > 2000) p.y = 2000;
      for (const ped of peds.current) { if (!ped.alive) continue; ped.x += ped.dx; ped.y += ped.dy; if (ped.x < 0 || ped.x > 2000) ped.dx *= -1; if (ped.y < 0 || ped.y > 2000) ped.dy *= -1; const d = Math.hypot(ped.x - c.x, ped.y - c.y); if (!onFoot && d < 28 && Math.abs(c.speed) > 2) { ped.alive = false; setStars(s => Math.min(5, s + 1)); setMsg("💥 You hit a pedestrian! Cops coming!"); } }
      if (stars > 0) { const cop = cops.current[0]; const a = Math.atan2(c.x - cop.x, -(c.y - cop.y)); cop.x += Math.sin(a) * 2.5; cop.y -= Math.cos(a) * 2.5; if (Math.hypot(cop.x - c.x, cop.y - c.y) < 30) { setHealth(h => Math.max(0, h - 1)); setMsg("🚔 COPS BUSTING YOU! Run!"); } }
      const md = Math.hypot(p.x - marker.current.x, p.y - marker.current.y);
      if (md < 60 && missionStep.current === 0) { missionStep.current = 1; marker.current = { x: 400, y: 400 }; setMission("Mission 2: Escape cops - go to BLUE marker, lose stars"); setMsg("✅ Mission 1 DONE! +$500"); setStars(0); }
      else if (md < 60 && missionStep.current === 1) { missionStep.current = 2; setMission("🎉 ALL MISSIONS DONE! Free Roam - Steal, Drive, Survive"); setMsg("🏆 YOU BEAT SAN KIRIMI!"); setStars(0); }
      const me = onFoot ? p : c;
      ctx.fillStyle = "#87ceeb"; ctx.fillRect(0, 0, 400, 350);
      ctx.fillStyle = "#2e7d32"; ctx.fillRect(0, 350, 400, 350);
      ctx.fillStyle = "#333"; ctx.beginPath(); ctx.moveTo(160, 700); ctx.lineTo(200, 350); ctx.lineTo(200, 350); ctx.lineTo(240, 700); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "yellow"; for (let i = 0; i < 10; i++) { const y = 360 + i * 35; const w = 2 + i * 0.8; ctx.fillRect(198 - w / 2, y, w, 12); }
      for (let i = 0; i < 6; i++) { const h = 80 + (i * 47) % 120; const x = i % 2 === 0 ? 20 + i * 12 : 300 - i * 8; ctx.fillStyle = ["#666", "#7a5a2a", "#2a4a6a", "#444"][i % 4]; ctx.fillRect(x, 360 - h, 60, h); ctx.fillStyle = "rgba(255,255,255,0.3)"; for (let wy = 0; wy < h - 10; wy += 18) for (let wx = 0; wx < 50; wx += 16) ctx.fillRect(x + 5 + wx, 365 - h + wy, 7, 9); }
      const mdx = (marker.current.x - me.x) * 0.08, mdy = (marker.current.y - me.y) * 0.08;
      ctx.fillStyle = missionStep.current === 2 ? "#22c55e" : "yellow"; ctx.beginPath(); ctx.arc(200 + Math.max(-120, Math.min(120, mdx)), 380 + Math.max(-30, Math.min(80, mdy)), 18, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#000"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center"; ctx.fillText("▼", 200 + Math.max(-120, Math.min(120, mdx)), 385 + Math.max(-30, Math.min(80, mdy)));
      for (const oc of cars.current) { const dx = (oc.x - me.x) * 0.15, dy = (oc.y - me.y) * 0.15; if (Math.abs(dx) > 180 || Math.abs(dy) > 200) continue; ctx.fillStyle = oc.color; ctx.fillRect(200 + dx - 22, 520 + dy - 35, 44, 70); ctx.fillStyle = "#111"; ctx.fillRect(200 + dx - 22, 520 + dy - 15, 44, 18); }
      for (const ped of peds.current) { if (!ped.alive) continue; const dx = (ped.x - me.x) * 0.15, dy = (ped.y - me.y) * 0.15; if (Math.abs(dx) > 180 || Math.abs(dy) > 200) continue; ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(200 + dx, 540 + dy, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#111"; ctx.fillRect(200 + dx - 8, 540 + dy + 8, 16, 20); }
      if (stars > 0) { const cop = cops.current[0]; const dx = (cop.x - me.x) * 0.15, dy = (cop.y - me.y) * 0.15; ctx.fillStyle = "#fff"; ctx.fillRect(200 + dx - 22, 520 + dy - 35, 44, 70); ctx.fillStyle = "#2563eb"; ctx.fillRect(200 + dx - 22, 520 + dy - 10, 44, 14); ctx.fillText("🚔", 200 + dx, 520 + dy); }
      if (!onFoot) {
        ctx.fillStyle = c.color; ctx.fillRect(165, 560, 70, 120); ctx.fillStyle = "#111"; ctx.fillRect(165, 590, 70, 28); ctx.fillStyle = "#93c5fd"; ctx.fillRect(170, 620, 60, 25);
        ctx.fillStyle = "#111"; ctx.fillRect(0, 640, 400, 60); ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif"; ctx.fillText("🎡 STEERING", 200, 665);
      } else {
        ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(200, 600, 22, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#16a34a"; ctx.fillRect(182, 622, 36, 50); ctx.fillStyle = "#111"; ctx.font = "20px sans-serif"; ctx.fillText("🧍 CJ", 200, 600);
      }
      ctx.fillStyle = "rgba(0,0,0,0.7)"; ctx.fillRect(10, 10, 110, 110); ctx.fillStyle = "#22c55e"; ctx.fillRect(10, 10, 110, 110); ctx.fillStyle = "red"; ctx.beginPath(); ctx.arc(10 + (me.x / 2000) * 110, 10 + (me.y / 2000) * 110, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "yellow"; ctx.beginPath(); ctx.arc(10 + (marker.current.x / 2000) * 110, 10 + (marker.current.y / 2000) * 110, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "left"; ctx.fillText("❤️ " + health, 130, 25); ctx.fillText("⭐".repeat(stars) || "No Wanted", 130, 45); ctx.fillText("$500", 130, 65); ctx.fillText(onFoot ? "ON FOOT" : "IN CAR", 130, 85);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [started, onFoot, stars]);
  const stealCar = () => {
    let best: any = null, bd = 999;
    for (const oc of cars.current) { const d = Math.hypot(oc.x - player.current.x, oc.y - player.current.y); if (d < bd) { bd = d; best = oc; } }
    if (best && bd < 90) { car.current = { x: best.x, y: best.y, angle: best.angle, speed: 0, color: best.color }; setOnFoot(false); setStars(s => Math.min(5, s + 1)); setMsg("🚗 You stole a car! Wanted +1 star"); }
    else setMsg("No car near you! Walk closer to a car");
  };
  const getOut = () => { player.current = { x: car.current.x + 40, y: car.current.y + 40, angle: car.current.angle, speed: 0 }; setOnFoot(true); setMsg("You are on foot. Walk to a car and STEAL it!"); };
  const punch = () => { for (const ped of peds.current) { if (ped.alive && Math.hypot(ped.x - player.current.x, ped.y - player.current.y) < 50) { ped.alive = false; setStars(s => Math.min(5, s + 1)); setMsg("👊 You knocked out a ped! Cops coming!"); } } };
  const onJoy = (e: any) => { const t = e.touches[0]; const r = e.currentTarget.getBoundingClientRect(); joy.current.x = Math.max(-1, Math.min(1, ((t.clientX - r.left) / r.width - 0.5) * 2)); joy.current.y = Math.max(-1, Math.min(1, ((t.clientY - r.top) / r.height - 0.5) * 2)); };
  return (
    <main style={{ maxWidth: 460, margin: "0 auto", padding: 8, background: "#111", minHeight: "100vh", color: "white", fontFamily: "sans-serif" }}>
      <h1 style={{ textAlign: "center", fontSize: 19, margin: 4 }}>🏙️ SAN KIRIMI - GTA SA Style</h1>
      <p style={{ textAlign: "center", margin: 4 }}>Speed: <b>{speed} km/h</b> | ❤️ {health} | ⭐ {stars} | {onFoot ? "🧍 On Foot" : "🚗 In Car"}</p>
      <p style={{ textAlign: "center", background: "#eab308", color: "black", padding: 8, borderRadius: 8, fontWeight: "bold", fontSize: 13 }}>{mission}</p>
      <p style={{ textAlign: "center", fontSize: 13, color: "#aaa" }}>{msg}</p>
      <canvas ref={canvasRef} width={400} height={700} style={{ width: "100%", height: "58vh", borderRadius: 12, background: "#87ceeb", border: "2px solid #444" }} />
      {!started && <button onClick={() => setStarted(true)} style={{ width: "100%", padding: 16, background: "#e11d48", color: "white", border: "none", borderRadius: 10, fontWeight: "bold", fontSize: 18, marginTop: 8 }}>▶️ START SAN KIRIMI</button>}
      {started && <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
        {!onFoot ? <button onClick={getOut} style={{ flex: 1, padding: 14, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>🚶 GET OUT</button> : <><button onClick={stealCar} style={{ flex: 1, padding: 14, background: "#eab308", border: "none", borderRadius: 10, color: "black", fontWeight: "bold" }}>🚗 STEAL CAR</button><button onClick={punch} style={{ flex: 1, padding: 14, background: "#e11d48", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>👊 PUNCH</button></>}
        <button onClick={() => setStars(0)} style={{ padding: 14, background: "#333", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>😇 Lose Cops</button>
      </div>}
      {started && <div onTouchMove={onJoy} onTouchEnd={() => joy.current = { x: 0, y: 0 }} style={{ margin: "10px auto", background: "#222", borderRadius: "50%", width: 130, height: 130, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, touchAction: "none" }}>🕹️</div>}
      <p style={{ textAlign: "center", fontSize: 12, color: "#aaa" }}>Drive with Joystick • Walk = same joystick • Get Out → Walk to car → Steal • Mission = go to Yellow Marker</p>
    </main>
  );
}
