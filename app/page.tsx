"use client";
import { useState, useRef, useEffect } from "react";

export default function Game() {
  const canvasRef = useRef<any>(null);
  const [started, setStarted] = useState(false);
  const [cam, setCam] = useState("chase");
  const [control, setControl] = useState("joystick");
  const [speed, setSpeed] = useState(0);
  const [tiltOn, setTiltOn] = useState(false);
  const [crashed, setCrashed] = useState(false);

  const car = useRef({ x: 1000, y: 1000, angle: 0, speed: 0 });
  const steer = useRef(0);
  const gas = useRef(0);
  const keys = useRef({ up: false, down: false, left: false, right: false });
  const joy = useRef({ x: 0, y: 0 });
  const camRef = useRef("chase");
  const controlRef = useRef("joystick");
  camRef.current = cam;
  controlRef.current = control;

  useEffect(() => {
    if (control !== "tilt" || !tiltOn) return;
    const fn = (e: any) => {
      steer.current = Math.max(-1, Math.min(1, (e.gamma || 0) / 20));
      gas.current = Math.max(-0.5, Math.min(1, ((e.beta || 0) - 30) / 30));
    };
    window.addEventListener("deviceorientation", fn);
    return () => window.removeEventListener("deviceorientation", fn);
  }, [control, tiltOn]);

  useEffect(() => {
    const d = (e: any) => {
      if (e.key === "ArrowUp" || e.key === "w") keys.current.up = true;
      if (e.key === "ArrowDown" || e.key === "s") keys.current.down = true;
      if (e.key === "ArrowLeft" || e.key === "a") keys.current.left = true;
      if (e.key === "ArrowRight" || e.key === "d") keys.current.right = true;
    };
    const u = (e: any) => {
      if (e.key === "ArrowUp" || e.key === "w") keys.current.up = false;
      if (e.key === "ArrowDown" || e.key === "s") keys.current.down = false;
      if (e.key === "ArrowLeft" || e.key === "a") keys.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d") keys.current.right = false;
    };
    window.addEventListener("keydown", d);
    window.addEventListener("keyup", u);
    return () => { window.removeEventListener("keydown", d); window.removeEventListener("keyup", u); };
  }, []);

  useEffect(() => {
    if (!started || crashed) return;
    let raf: any;
    const loop = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const c = car.current;
      const ct = controlRef.current;

      if (ct === "arrows") {
        if (keys.current.left) steer.current = -1;
        else if (keys.current.right) steer.current = 1;
        else steer.current *= 0.8;
        if (keys.current.up) gas.current = 1;
        else if (keys.current.down) gas.current = -0.6;
        else gas.current *= 0.9;
      }
      if (ct === "joystick") { steer.current = joy.current.x * 2; gas.current = -joy.current.y * 2; }
      if (ct === "wheel") { gas.current = 0.9; }

      c.speed += gas.current * 0.35;
      c.speed *= 0.985;
      if (c.speed > 90) c.speed = 90;
      if (c.speed < -25) c.speed = -25;
      c.angle += steer.current * (c.speed / 50) * 0.06;
      c.x += Math.sin(c.angle) * c.speed / 10;
      c.y -= Math.cos(c.angle) * c.speed / 10;
      if (c.x < 0) c.x = 0;
      if (c.x > 2000) c.x = 2000;
      if (c.y < 0) c.y = 0;
      if (c.y > 2000) c.y = 2000;
      setSpeed(Math.abs(Math.floor(c.speed * 2)));

      const camX = c.x - 200;
      const camY = c.y - 350;
      const curCam = camRef.current;

      ctx.clearRect(0, 0, 400, 700);
      ctx.fillStyle = "#3a3a3a";
      ctx.fillRect(0, 0, 400, 700);

      // GTA CITY - roads every 400px
      for (let gx = 0; gx < 6; gx++) {
        const rx = gx * 400 - camX;
        ctx.fillStyle = "#222";
        ctx.fillRect(rx, 0, 100, 700);
        ctx.fillStyle = "#facc15";
        for (let y = 0; y < 700; y += 60) ctx.fillRect(rx + 48, y, 4, 30);
      }
      for (let gy = 0; gy < 6; gy++) {
        const ry = gy * 400 - camY;
        ctx.fillStyle = "#222";
        ctx.fillRect(0, ry, 400, 100);
        ctx.fillStyle = "#fff";
        for (let x = 0; x < 400; x += 60) ctx.fillRect(x, ry + 48, 30, 4);
      }

      // Buildings - blocks between roads
      for (let bx = 0; bx < 5; bx++) {
        for (let by = 0; by < 5; by++) {
          const wx = bx * 400 + 120;
          const wy = by * 400 + 120;
          const sx = wx - camX;
          const sy = wy - camY;
          if (sx < -200 || sx > 500 || sy < -200 || sy > 800) continue;
          const colors = ["#7a5a2a", "#2a5a7a", "#7a2a5a", "#5a7a2a", "#8a8a8a"];
          ctx.fillStyle = colors[(bx + by) % 5];
          ctx.fillRect(sx, sy, 180, 180);
          ctx.fillStyle = "rgba(255,255,0,0.7)";
          for (let wy2 = 0; wy2 < 4; wy2++) for (let wx2 = 0; wx2 < 4; wx2++) ctx.fillRect(sx + 15 + wx2 * 40, sy + 15 + wy2 * 40, 18, 18);
          ctx.fillStyle = "#fff";
          ctx.font = "bold 12px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("CITY", sx + 90, sy + 95);
        }
      }

      // Trees / parks
      ctx.font = "28px sans-serif";
      ctx.fillText("🌳", 300 - camX, 300 - camY);
      ctx.fillText("🌳", 1500 - camX, 1100 - camY);
      ctx.fillText("⛽", 1100 - camX, 1100 - camY);

      // CAR + CAMERA
      if (curCam === "top") {
        ctx.save();
        ctx.translate(200, 350);
        ctx.rotate(c.angle);
        ctx.font = "48px sans-serif";
        ctx.fillText("🚙", 0, 16);
        ctx.restore();
      } else if (curCam === "chase") {
        ctx.save();
        ctx.translate(200, 420);
        ctx.rotate(c.angle * 0.1);
        ctx.font = "70px sans-serif";
        ctx.fillText("🚙", 0, 24);
        ctx.restore();
      } else {
        // COCKPIT - inside car, hands + steering
        ctx.fillStyle = "#0a0a0a";
        ctx.fillRect(0, 480, 400, 220);
        ctx.fillStyle = "#222";
        ctx.fillRect(0, 480, 400, 16);
        ctx.fillStyle = "#333";
        ctx.fillRect(30, 500, 340, 60);
        ctx.fillStyle = "#22c55e";
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("SPEED " + Math.abs(Math.floor(c.speed * 2)) + " km/h", 50, 535);
        ctx.fillStyle = "#facc15";
        ctx.fillText("GTA CITY", 260, 535);
        ctx.save();
        ctx.translate(200, 640);
        ctx.rotate(steer.current * 0.9);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(0, 0, 45, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(0, -45);
        ctx.moveTo(0, 0); ctx.lineTo(-32, 32);
        ctx.moveTo(0, 0); ctx.lineTo(32, 32);
        ctx.stroke();
        ctx.restore();
        ctx.font = "30px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✋", 162 + steer
