"use client";
import { useState, useRef, useEffect } from "react";

export default function Game() {
  const canvasRef = useRef<any>(null);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(0);
  const car = useRef({ x: 1000, y: 1000, angle: 0, speed: 0 });
  const steer = useRef(0);
  const gas = useRef(0);
  const joy = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!started) return;
    let raf: any;
    const loop = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const c = car.current;
      c.speed += gas.current * 0.3;
      c.speed *= 0.98;
      if (c.speed > 80) c.speed = 80;
      if (c.speed < -20) c.speed = -20;
      c.angle += steer.current * 0.04;
      c.x += Math.sin(c.angle) * c.speed / 10;
      c.y -= Math.cos(c.angle) * c.speed / 10;
      if (c.x < 0) c.x = 0;
      if (c.x > 2000) c.x = 2000;
      if (c.y < 0) c.y = 0;
      if (c.y > 2000) c.y = 2000;
      setSpeed(Math.abs(Math.floor(c.speed * 2)));
      const camX = c.x - 200;
      const camY = c.y - 280;
      ctx.fillStyle = "#5a7a2a";
      ctx.fillRect(0, 0, 400, 560);
      ctx.fillStyle = "#8a6a3a";
      ctx.fillRect(900 - camX, 0, 200, 2000);
      ctx.font = "36px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🌳", 500 - camX, 500 - camY);
      ctx.fillText("🪨", 1200 - camX, 800 - camY);
      ctx.fillText("🏠", 700 - camX, 400 - camY);
      ctx.save();
      ctx.translate(200, 340);
      ctx.rotate(c.angle);
      ctx.fillText("🚙", 0, 20);
      ctx.restore();
      ctx.fillStyle = "rgba(0,0,0,0.7)";
      ctx.fillRect(10, 10, 90, 90);
      ctx.fillStyle = "red";
      ctx.beginPath();
      ctx.arc(10 + (c.x / 2000) * 90, 10 + (c.y / 2000) * 90, 4, 0, Math.PI * 2);
      ctx.fill();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [started]);

  const onJoy = (e: any) => {
    const t = e.touches[0];
    const r = e.currentTarget.getBoundingClientRect();
    joy.current.x = (t.clientX - r.left) / r.width - 0.5;
    joy.current.y = (t.clientY - r.top) / r.height - 0.5;
    steer.current = joy.current.x * 2;
    gas.current = -joy.current.y * 2;
  };

  return (
    <main style={{ maxWidth: 460, margin: "0 auto", padding: 10, background: "#1a1a1a", minHeight: "100vh", color: "white", fontFamily: "sans-serif" }}>
      <h1 style={{ textAlign: "center" }}>Kirimi Off-Road - Open World</h1>
      <p style={{ textAlign: "center" }}>Speed: {speed} km/h | Drive anywhere!</p>
      <canvas ref={canvasRef} width={400} height={560} style={{ width: "100%", borderRadius: 12, background: "#5a7a2a" }} />
      {!started && <button onClick={() => setStarted(true)} style={{ width: "100%", padding: 16, background: "#e11d48", color: "white", border: "none", borderRadius: 10, fontWeight: "bold", fontSize: 18, marginTop: 10 }}>START OPEN WORLD</button>}
      {started && <div onTouchMove={onJoy} onTouchEnd={() => { joy.current = { x: 0, y: 0 }; steer.current = 0; gas.current = 0; }} style={{ marginTop: 12, background: "#222", borderRadius: "50%", width: 140, height: 140, margin: "12px auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>🕹️</div>}
      <p style={{ textAlign: "center", fontSize: 12, color: "#aaa" }}>Joystick: Push up to drive, left/right to steer. Open World - no road!</p>
    </main>
  );
}
