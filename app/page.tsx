"use client";
import { useState, useEffect, useRef } from "react";

type Cam = "chase" | "top" | "cockpit";
type Control = "arrows" | "wheel" | "tilt" | "joystick";

export default function OpenWorld() {
  const [cam, setCam] = useState<Cam>("chase");
  const [control, setControl] = useState<Control>("joystick");
  const [speed, setSpeed] = useState(0);
  const [pos, setPos] = useState({ x: 1000, y: 1000 });
  const [started, setStarted] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(false);
  const [crashed, setCrashed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const car = useRef({ x: 1000, y: 1000, angle: 0, speed: 0 });
  const steer = useRef(0);
  const gas = useRef(0);
  const keys = useRef({ up: false, down: false, left: false, right: false });
  const joy = useRef({ x: 0, y: 0, active: false });
  const world = useRef<any[]>([]);
  useEffect(() => {
    let objs: any[] = [];
    for (let i = 0; i < 120; i++) objs.push({ x: Math.random() * 2000, y: Math.random() * 2000, type: Math.random() > 0.5 ? "tree" : "rock" });
    for (let i = 0; i < 10; i++) objs.push({ x: 300 + i * 150, y: 400, type: "house" });
    for (let i = 0; i < 20; i++) objs.push({ x: Math.random() * 2000, y: 1500 + Math.random() * 200, type: "water" });
    world.current = objs;
  }, []);
  useEffect(() => {
    if (control !== "tilt" || !tiltEnabled) return;
    const onTilt = (e: DeviceOrientationEvent) => {
      const g = e.gamma || 0; const b = e.beta || 0;
      steer.current = Math.max(-1, Math.min(1, g / 20));
      gas.current = Math.max(-0.5, Math.min(1, (b - 30) / 30));
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, [control, tiltEnabled]);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w") keys.current.up = true;
      if (e.key === "ArrowDown" || e.key === "s") keys.current.down = true;
      if (e.key === "ArrowLeft" || e.key === "a") keys.current.left = true;
      if (e.key === "ArrowRight" || e.key === "d") keys.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w") keys.current.up = false;
      if (e.key === "ArrowDown" || e.key === "s") keys.current.down = false;
      if (e.key === "ArrowLeft" || e.key === "a") keys.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d") keys.current.right = false;
    };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);
  useEffect(() => {
    if (!started || crashed) return;
    let raf: number;
    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const c = car.current;
      if (control === "arrows") {
        if (keys.current.left) steer.current = -1;
        else if (keys.current.right) steer.current = 1;
        else steer.current *= 0.8;
        if (keys.current.up) gas.current = 1;
        else if (keys.current.down) gas.current = -0.6;
        else gas.current *= 0.9;
      }
      if (control === "joystick") { steer.current = joy.current.x; gas.current = -joy.current.y; }
      if (control === "wheel") { gas.current = 0.8; }
      c.speed += gas.current * 0.25; c.speed *= 0.98; c.speed = Math.max(-30, Math.min(80, c.speed));
      c.angle += steer.current * (c.speed / 40) * 0.05;
      c.x += Math.sin(c.angle) * c.speed / 10; c.y -= Math.cos(c.angle) * c.speed / 10;
      c.x = Math.max(0, Math.min(2000, c.x)); c.y = Math.max(0, Math.min(2000, c.y));
      setSpeed(Math.abs(Math.floor(c.speed * 2))); setPos({ x: Math.floor(c.x), y: Math.floor(c.y) });
      for (const o of world.current) {
        if (Math.abs(o.x - c.x) < 28 && Math.abs(o.y - c.y) < 28 && o.type !== "water") {
          c.speed = -c.speed * 0.4;
          if (Math.abs(c.speed) > 20) { setCrashed(true); return; }
        }
      }
      const camX = c.x - 200; const camY = c.y - 280;
      ctx.clearRect(0, 0, 400, 560);
      ctx.fillStyle = "#5a7a2a"; ctx.fillRect(0, 0, 400, 560);
      ctx.fillStyle = "#8a6a3a"; ctx.fillRect(900 - camX, -camY, 200, 2000);
      world.current.forEach((o) => {
        const sx = o.x - camX; const sy = o.y - camY;
        if (sx < -50 || sx > 450 || sy < -50 || sy > 610) return;
        ctx.font = "36px sans-serif"; ctx.textAlign = "center";
        if (o.type === "tree") ctx.fillText("🌳", sx, sy);
        if (o.type === "rock") ctx.fillText("🪨", sx, sy);
        if (o.type === "house") { ctx.font = "44px sans-serif"; ctx.fillText("🏠", sx, sy); }
        if (o.type === "water") { ctx.fillStyle = "#3b82f6"; ctx.fillRect(sx - 20, sy - 20, 40, 40); }
      });
      ctx.save();
      if (cam === "top") { ctx.translate(200, 280); ctx.rotate(c.angle); ctx.font = "48px sans-serif"; ctx.fillText("🚙", 0, 16); }
      else if (cam === "chase") { ctx.translate(200, 340); ctx.rotate(c.angle * 0.1); ctx.font = "64px sans-serif"; ctx.fillText("🚙", 0, 22); }
      else {
        ctx.fillStyle = "#111"; ctx.fillRect(0, 380, 400, 180);
        ctx.fillStyle = "#333"; ctx.fillRect(40, 400, 320, 60);
        ctx.fillStyle = "#22c55e"; ctx.font = "bold 16px sans-serif"; ctx.textAlign = "left"; ctx.fillText("SPEED " + Math.abs(Math.floor(c.speed * 2)) + " km/h", 70, 435);
        ctx.fillStyle = "#facc15"; ctx.fillText("X " + Math.floor(c.x) + " Y " + Math.floor(c.y), 240, 435);
        ctx.save(); ctx.translate(200, 520); ctx.rotate(steer.current * 0.8);
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -42); ctx.moveTo(0, 0); ctx.lineTo(-30, 30); ctx.moveTo(0, 0); ctx.lineTo(30, 30); ctx.stroke();
        ctx.restore();
        ctx.font = "28px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("✋", 165 + steer.current * 10, 515);
        ctx.fillText("🤚", 215 + steer.current * 10, 515);
      }
      ctx.restore();
      ctx.fillStyle = "rgba(0,0,0,0.7)"; ctx.fillRect(10, 10, 90, 90);
      ctx.fillStyle = "white"; ctx.font = "10px sans-serif"; ctx.textAlign = "left"; ctx.fillText("MAP", 14, 20);
      ctx.fillStyle = "red"; ctx.beginPath(); ctx.arc(10 + (c.x / 2000) * 90, 10 + (c.y / 2000) * 90, 4, 0, Math.PI * 2); ctx.fill();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [started, crashed, cam, control]);
  const startGame = () => { car.current = { x: 1000, y: 1000, angle: 0, speed: 0 }; setCrashed(false); setStarted(true); };
  const askTilt = async () => {
    // @ts-ignore
    if (typeof DeviceOrientationEvent !== "undefined" && typeof (DeviceOrientationEvent as any).requestPermission === "function") {
      try { // @ts-ignore
        const res = await (DeviceOrientationEvent as any).requestPermission();
        if (res === "granted") setTiltEnabled(true);
      } catch {}
    } else setTiltEnabled(true);
    setControl("tilt");
  };
  const onWheelDrag = (e: React.TouchEvent | React.MouseEvent) => {
    const x = "touches" in e ? e.touches[0].clientX : e.clientX;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    steer.current = Math.max(-1, Math.min(1, ((x - rect.left) / rect.width - 0.5) * 2));
    gas.current = 0.8;
  };
  const onJoy = (e: React.TouchEvent) => {
    const t = e.touches[0];
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    joy.current.x = Math.max(-1, Math.min(1, ((t.clientX - rect.left) / rect.width - 0.5) * 2));
    joy.current.y = Math.max(-1, Math.min(1, ((t.clientY - rect.top) / rect.height - 0.5) * 2));
    joy.current.active = true;
  };
  return (
    <main style={{ maxWidth: 460, margin: "0 auto", padding: 10, fontFamily: "sans-serif", background: "#1a1a1a", minHeight: "100vh", color: "white" }}>
      <h1 style={{ textAlign: "center" }}>🌍 Kirimi Off-Road - Open World</h1>
      <p style={{ textAlign: "center" }}>Speed: <b>{speed} km/h</b> | Pos: <b>{pos.x}, {pos.y}</b> | Map: 2000 x 2000</p>
      <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
        <button onClick={() => setCam("chase")} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: cam === "chase" ? "#e11d48" : "#333", color: "white", fontWeight: "bold" }}>📷 Chase</button>
        <button onClick={() => setCam("top")} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: cam === "top" ? "#e11d48" : "#333", color: "white", fontWeight: "bold" }}>🗺️ Top</button>
        <button onClick={() => setCam("cockpit")} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: cam === "cockpit" ? "#e11d48" : "#333", color: "white", fontWeight: "bold" }}>🚗 Cockpit</button>
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
        <button onClick={() => setControl("joystick")} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: control === "joystick" ? "#22c55e" : "#333", color: "white", fontWeight: "bold" }}>🕹️ Joystick</button>
        <button onClick={() => setControl("arrows")} style={{ flex:
