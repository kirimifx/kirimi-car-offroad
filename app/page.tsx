"use client";
import { useRef, useState, useEffect } from "react";
export default function Home() {
  const canvasRef = useRef<any>(null);
  const [started, setStarted] = useState(false);
  const [crashed, setCrashed] = useState(false);
  const [cam, setCam] = useState("chase");
  const [control, setControl] = useState("joystick");
  const [speed, setSpeed] = useState(0);
  const [tiltOn, setTiltOn] = useState(false);
  const car = useRef({ x: 1000, y: 1000, angle: 0, speed: 0 });
  const keys = useRef({ up: false, down: false, left: false, right: false });
  const joy = useRef({ x: 0, y: 0 });
  const steer = useRef(0);
  const gas = useRef(0);
  const tilt = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const kd = (e: any) => { if (e.key === "ArrowUp" || e.key === "w") keys.current.up = true; if (e.key === "ArrowDown" || e.key === "s") keys.current.down = true; if (e.key === "ArrowLeft" || e.key === "a") keys.current.left = true; if (e.key === "ArrowRight" || e.key === "d") keys.current.right = true; };
    const ku = (e: any) => { if (e.key === "ArrowUp" || e.key === "w") keys.current.up = false; if (e.key === "ArrowDown" || e.key === "s") keys.current.down = false; if (e.key === "ArrowLeft" || e.key === "a") keys.current.left = false; if (e.key === "ArrowRight" || e.key === "d") keys.current.right = false; };
    const onOri = (e: any) => { tilt.current.x = (e.gamma || 0) / 30; tilt.current.y = (e.beta || 0) / 30; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku); window.addEventListener("deviceorientation", onOri);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); window.removeEventListener("deviceorientation", onOri); };
  }, []);
  useEffect(() => {
    if (!started || crashed) return;
    let raf: number;
    const cv = canvasRef.current; if (!cv) return;
    const ctx = cv.getContext("2d");
    const buildings = Array.from({ length: 60 }, (_, i) => ({ x: (i * 317) % 2000, y: (i * 541) % 2000, w: 80 + (i % 4) * 20, h: 80 + (i % 3) * 30, c: ["#444", "#555", "#666", "#7a5a2a", "#2a4a6a"][i % 5] }));
    const trees = Array.from({ length: 40 }, (_, i) => ({ x: (i * 173) % 2000, y: (i * 389) % 2000 }));
    const loop = () => {
      const c = car.current;
      let acc = 0, turn = 0;
      if (control === "joystick") { acc = -joy.current.y; turn = joy.current.x; }
      else if (control === "arrows" || control === "wheel") {
        if (keys.current.up) acc = 1; if (keys.current.down) acc = -0.6;
        if (keys.current.left) turn = -1; if (keys.current.right) turn = 1;
        if (control === "wheel") { turn = steer.current; acc = gas.current; }
      } else if (control === "tilt") { turn = Math.max(-1, Math.min(1, tilt.current.x)); acc = Math.max(-0.5, Math.min(1, -tilt.current.y + 0.3)); }
      if (control === "wheel") { gas.current *= 0.98; }
      c.speed += acc * 0.35; c.speed *= 0.985; if (c.speed > 9) c.speed = 9; if (c.speed < -3) c.speed = -3;
      c.angle += turn * 0.06 * (c.speed / 5); c.x += Math.sin(c.angle) * c.speed; c.y -= Math.cos(c.angle) * c.speed;
      if (c.x < 20) c.x = 20; if (c.x > 1980) c.x = 1980; if (c.y < 20) c.y = 20; if (c.y > 1980) c.y = 1980;
      let hit = false;
      for (const b of buildings) { if (c.x > b.x && c.x < b.x + b.w && c.y > b.y && c.y < b.y + b.h) hit = true; }
      if (hit && Math.abs(c.speed) > 4) { setCrashed(true); return; }
      if (hit) { c.speed = 0; c.x -= Math.sin(c.angle) * 8; c.y += Math.cos(c.angle) * 8; }
      setSpeed(Math.round(Math.abs(c.speed) * 18));
      ctx.fillStyle = "#2e7d32"; ctx.fillRect(0, 0, 400, 700);
      const camX = cam === "top" ? 1000 : c.x, camY = cam === "top" ? 1000 : c.y;
      const zoom = cam === "top" ? 0.18 : 1;
      ctx.save(); ctx.translate(200, 350); ctx.scale(zoom, zoom); if (cam !== "top") ctx.rotate(-c.angle); ctx.translate(-camX, -camY);
      ctx.fillStyle = "#555"; ctx.fillRect(0, 0, 2000, 2000);
      ctx.fillStyle = "#333"; for (let i = 0; i <= 2000; i += 250) { ctx.fillRect(i, 0, 50, 2000); ctx.fillRect(0, i, 2000, 50); }
      ctx.fillStyle = "yellow"; for (let i = 0; i <= 2000; i += 250) { for (let y = 0; y < 2000; y += 30) ctx.fillRect(i + 22, y, 6, 15); }
      ctx.fillStyle = "#eab308"; ctx.fillRect(850, 850, 300, 200); ctx.fillStyle = "white"; ctx.font = "bold 28px sans-serif"; ctx.textAlign = "center"; ctx.fillText("⛽ PETROL", 1000, 950); ctx.fillText("STATION", 1000, 980);
      for (const b of buildings) { ctx.fillStyle = b.c; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.fillStyle = "rgba(255,255,255,0.25)"; for (let wx = 8; wx < b.w - 8; wx += 18) for (let wy = 8; wy < b.h - 8; wy += 18) ctx.fillRect(b.x + wx, b.y + wy, 8, 8); }
      for (const t of trees) { ctx.fillStyle = "#14532d"; ctx.beginPath(); ctx.arc(t.x, t.y, 18, 0, Math.PI * 2); ctx.fill(); }
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle);
      ctx.fillStyle = "#e11d48"; ctx.fillRect(-14, -28, 28, 56); ctx.fillStyle = "#111"; ctx.fillRect(-14, -20, 28, 10); ctx.fillRect(-14, 10, 28, 10); ctx.fillStyle = "#93c5fd"; ctx.fillRect(-12, -8, 24, 14);
      ctx.restore();
      ctx.restore();      if (cam === "cockpit") {
        ctx.fillStyle = "#1a1a1a"; ctx.fillRect(0, 520, 400, 180);
        ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(200, 620, 85, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(200, 620, 70, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.translate(200, 620); ctx.rotate(steer.current * 1.2 + c.angle * 0.1); ctx.fillStyle = "#888"; ctx.fillRect(-70, -6, 140, 12); ctx.fillRect(-6, -70, 12, 140); ctx.restore();
        ctx.font = "38px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("✋", 162 + steer.current * 12, 635);
        ctx.fillText("🤚", 218 + steer.current * 12, 635);
      }
      ctx.fillStyle = "rgba(0,0,0,0.75)"; ctx.fillRect(10, 10, 100, 100); ctx.fillStyle = "#fff"; ctx.font = "10px sans-serif"; ctx.textAlign = "left"; ctx.fillText("GTA MAP", 14, 22); ctx.fillStyle = "red"; ctx.beginPath(); ctx.arc(10 + (c.x / 2000) * 100, 10 + (c.y / 2000) * 100, 5, 0, Math.PI * 2); ctx.fill();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [started, crashed]);
  const start = () => { car.current = { x: 1000, y: 1000, angle: 0, speed: 0 }; setCrashed(false); setStarted(true); };
  const askTilt = async () => { try { const DOE: any = DeviceOrientationEvent; if (DOE && DOE.requestPermission) { const r = await DOE.requestPermission(); if (r === "granted") setTiltOn(true); } else setTiltOn(true); } catch { setTiltOn(true); } setControl("tilt"); };
  const onWheel = (e: any) => { const x = e.touches ? e.touches[0].clientX : e.clientX; const r = e.currentTarget.getBoundingClientRect(); steer.current = Math.max(-1, Math.min(1, ((x - r.left) / r.width - 0.5) * 2)); gas.current = 0.9; };
  const onJoy = (e: any) => { const t = e.touches[0]; const r = e.currentTarget.getBoundingClientRect(); joy.current.x = Math.max(-1, Math.min(1, ((t.clientX - r.left) / r.width - 0.5) * 2)); joy.current.y = Math.max(-1, Math.min(1, ((t.clientY - r.top) / r.height - 0.5) * 2)); };
  const camBtn = (v: string) => ({ flex: 1, padding: 10, borderRadius: 8, border: "none", background: cam === v ? "#e11d48" : "#333", color: "white", fontWeight: "bold" as any });
  const ctlBtn = (v: string) => ({ flex: 1, padding: 10, borderRadius: 8, border: "none", background: control === v ? "#22c55e" : "#333", color: "white", fontWeight: "bold" as any });
  return (
    <main style={{ maxWidth: 460, margin: "0 auto", padding: 8, background: "#111", minHeight: "100vh", color: "white", fontFamily: "sans-serif" }}>
      <h1 style={{ textAlign: "center", fontSize: 20, margin: 4 }}>🏙️ Kirimi GTA - Off-Road City</h1>
      <p style={{ textAlign: "center", margin: 4 }}>Speed: <b>{speed} km/h</b> | Portrait | Open City</p>
      <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
        <button onClick={() => setCam("chase")} style={camBtn("chase")}>📷 Chase</button>
        <button onClick={() => setCam("top")} style={camBtn("top")}>🗺️ Top</button>
        <button onClick={() => setCam("cockpit")} style={camBtn("cockpit")}>🚗 Cockpit</button>
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
        <button onClick={() => setControl("joystick")} style={ctlBtn("joystick")}>🕹️ Joy</button>
        <button onClick={() => setControl("arrows")} style={ctlBtn("arrows")}>⬆️ Arrows</button>
        <button onClick={() => setControl("wheel")} style={ctlBtn("wheel")}>🎡 Wheel</button>
        <button onClick={askTilt} style={ctlBtn("tilt")}>📱 Tilt {tiltOn ? "ON" : ""}</button>
      </div>
      <canvas ref={canvasRef} width={400} height={700} style={{ width: "100%", height: "62vh", borderRadius: 12, background: "#333", border: "2px solid #444" }} />
      {(!started || crashed) && <button onClick={start} style={{ width: "100%", padding: 16, background: "#e11d48", color: "white", border: "none", borderRadius: 10, fontWeight: "bold", fontSize: 18, marginTop: 8 }}>{crashed ? "💥 CRASHED - Respawn" : "▶️ START GTA CITY"}</button>}
      {started && !crashed && control === "joystick" && (<div onTouchMove={onJoy} onTouchEnd={() => { joy.current = { x: 0, y: 0 }; }} style={{ margin: "10px auto", background: "#222", borderRadius: "50%", width: 130, height: 130, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, touchAction: "none" }}>🕹️</div>)}
      {started && !crashed && control === "arrows" && (<div style={{ textAlign: "center", marginTop: 10 }}><button onTouchStart={() => keys.current.up = true} onTouchEnd={() => keys.current.up = false} style={{ padding: "14px 30px", fontSize: 22, borderRadius: 10, border: "none", background: "#333", color: "white" }}>⬆️</button><div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 8 }}><button onTouchStart={() => keys.current.left = true} onTouchEnd={() => keys.current.left = false} style={{ padding: "14px 22px", fontSize: 22, borderRadius: 10, border: "none", background: "#333", color: "white" }}>⬅️</button><button onTouchStart={() => keys.current.down = true} onTouchEnd={() => keys.current.down = false} style={{ padding: "14px 22px", fontSize: 22, borderRadius: 10, border: "none", background: "#333", color: "white" }}>⬇️</button><button onTouchStart={() => keys.current.right = true} onTouchEnd={() => keys.current.right = false} style={{ padding: "14px 22px", fontSize: 22, borderRadius: 10, border: "none", background: "#333", color: "white" }}>➡️</button></div></div>)}
      {started && !crashed && control === "wheel" && (<div onTouchMove={onWheel} onMouseMove={(e: any) => { if (e.buttons === 1) onWheel(e); }} style={{ marginTop: 10, background: "#222", borderRadius: 50, height: 110, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70, touchAction: "none" }}><span style={{ display: "inline-block", transform: "rotate(" + steer.current * 90 + "deg)" }}>🎡</span></div>)}
      {started && !crashed && control === "tilt" && <p style={{ textAlign: "center", background: "#222", padding: 12, borderRadius: 10 }}>📱 Tilt phone to steer + drive! {tiltOn ? "ON" : "Tap Tilt to allow"}</p>}
      <p style={{ textAlign: "center", fontSize: 12, color: "#aaa" }}>Portrait GTA City: Buildings, Roads, Petrol Station ⛽ | Cockpit = Hands + Steering Wheel</p>
    </main>
  );
}
