"use client";
import { useRef, useState } from "react";

const F: Record<string, number> = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0,
  B4: 493.88, C5: 523.25, D5: 587.33,
};

const SONGS: { name: string; beat: number; notes: [string, number][] }[] = [
  {
    name: "🎄 Jingle Bells (piano)",
    beat: 0.42,
    notes: [["E4",1],["E4",1],["E4",2],["E4",1],["E4",1],["E4",2],["E4",1],["G4",1],["C4",1.5],["D4",0.5],["E4",4]],
  },
  {
    name: "🎅 We Wish You A Merry Christmas (piano)",
    beat: 0.42,
    notes: [["C4",1],["F4",1],["F4",0.5],["G4",0.5],["F4",0.5],["E4",0.5],["D4",1],["D4",1],["D4",1],["G4",1],["G4",0.5],["A4",0.5],["G4",0.5],["F4",0.5],["E4",1],["C4",1]],
  },
  {
    name: "❄️ Silent Night (piano)",
    beat: 0.6,
    notes: [["G4",2],["A4",1],["G4",1],["E4",3],["G4",2],["A4",1],["G4",1],["E4",3]],
  },
  {
    name: "🎁 Deck The Halls (piano)",
    beat: 0.42,
    notes: [["G4",1],["F4",1],["E4",1],["D4",1],["C4",1],["D4",1],["E4",1],["C4",2],["E4",1],["F4",1],["G4",1],["A4",1],["G4",1],["F4",1],["E4",1],["D4",1],["C4",3]],
  },
];

export default function PianoPlayer() {
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [songIndex, setSongIndex] = useState(0);

  const note = (ctx: AudioContext, freq: number, t: number, dur: number, vol: number) => {
    [[1, 1], [2, 0.35], [3, 0.15], [4, 0.06]].forEach(([mult, amp]) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = mult === 1 ? "triangle" : "sine";
      osc.frequency.value = freq * mult;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * amp, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  };

  const stop = () => {
    if (timerRef.current !== null) clearInterval(timerRef.current);
    timerRef.current = null;
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    setPlaying(false);
  };

  const play = (idx: number) => {
    stop();
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const song = SONGS[idx];
    let step = 0;
    let t = ctx.currentTime + 0.1;
    timerRef.current = window.setInterval(() => {
      if (step >= song.notes.length) { step = 0; t = ctx.currentTime + 0.3; }
      const [n, beats] = song.notes[step];
      note(ctx, F[n], t, beats * song.beat * 1.1, 0.28);
      t += beats * song.beat;
      step++;
    }, 80);
    setSongIndex(idx);
    setPlaying(true);
  };

  return (
    <div style={{ background: "#111827", padding: 12, borderRadius: 12, color: "white", fontFamily: "sans-serif" }}>
      <p style={{ margin: "0 0 8px" }}>Now: <b>{SONGS[songIndex].name}</b></p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {SONGS.map((s, i) => (
          <button key={s.name} onClick={() => play(i)} style={{ padding: "6px 10px", borderRadius: 15, border: "none", background: songIndex === i && playing ? "#c1121f" : "#1e293b", color: "white", fontSize: 12, fontWeight: "bold" }}>
            {s.name.split(" (")[0]}
          </button>
        ))}
        <button onClick={stop} style={{ padding: "6px 10px", borderRadius: 15, border: "none", background: "#333", color: "white", fontSize: 12, fontWeight: "bold" }}>⏹ Stop</button>
      </div>
    </div>
  );
}
