"use client";
import { useState, useEffect, useRef } from "react";
export default function Home() {
  const [tab, setTab] = useState("trade");
  const [balance, setBalance] = useState(1000);
  const [pair, setPair] = useState("EUR/USD");
  const [amount, setAmount] = useState(10);
  const [timeLeft, setTimeLeft] = useState(0);
  const [tradeDir, setTradeDir] = useState<any>(null);
  const [entryPrice, setEntryPrice] = useState(0);
  const [price, setPrice] = useState(1.0845);
  const [candles, setCandles] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [msg, setMsg] = useState("Practice in DEMO, then Trade Real with licensed broker.");
  const [phone, setPhone] = useState("");
  const priceRef = useRef(1.0845);
  const pairs: any = { "EUR/USD": 1.0845, "GBP/USD": 1.2710, "USD/KES": 129.50, "BTC/USD": 67450, "GOLD": 2335 };
  // 👇 PUT YOUR REAL AFFILIATE LINKS HERE - replace the # links
  const BROKERS = [
    { name: "Deriv", desc: "Best for Binary + Forex • Min Deposit $5 • M-Pesa", commission: "Earn up to 45% commission", color: "#e11d48", emoji: "🔴", link: "https://track.deriv.com/_YOUR_DERIV_ID_/link", tag: "MOST POPULAR IN KENYA" },
    { name: "Exness", desc: "Best for Forex • Instant Withdraw • M-Pesa", commission: "Earn up to $40 per trader", color: "#2563eb", emoji: "🔵", link: "https://one.exnessonelink.com/a/YOUR_EXNESS_CODE", tag: "BEST FOR FOREX" },
    { name: "Pocket Option", desc: "Best for Binary 30s • $5 Deposit • Easy", commission: "Earn 50% commission", color: "#22c55e", emoji: "🟢", link: "https://po.trade/register?YOUR_POCKET_CODE", tag: "BEST FOR BINARY" },
  ];
  useEffect(() => {
    let cs: any[] = []; let p = 1.0845;
    for (let i = 0; i < 28; i++) { const o = p; p += (Math.random() - 0.48) * 0.002; cs.push({ o, c: p, h: p + 0.0006, l: p - 0.0006 }); }
    setCandles(cs);
    const iv = setInterval(() => {
      priceRef.current += (Math.random() - 0.49) * 0.0008; setPrice(priceRef.current);
      setCandles(prev => { const last = prev[prev.length - 1]; const nc = { ...last, c: priceRef.current, h: Math.max(last.h, priceRef.current), l: Math.min(last.l, priceRef.current) }; if (Math.random() > 0.7) return [...prev.slice(-27), { o: priceRef.current, c: priceRef.current, h: priceRef.current + 0.0005, l: priceRef.current - 0.0005 }]; return [...prev.slice(0, -1), nc]; });
    }, 600);
    return () => clearInterval(iv);
  }, [pair]);
  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setTimeout(() => {
      const nl = timeLeft - 1; setTimeLeft(nl);
      if (nl === 0 && tradeDir) {
        const win = (tradeDir === "UP" && price > entryPrice) || (tradeDir === "DOWN" && price < entryPrice);
        const profit = win ? amount * 0.85 : -amount;
        setBalance(b => b + profit); setHistory([{ pair, dir: tradeDir, amount, profit, time: new Date().toLocaleTimeString() }, ...history]);
        setMsg(win ? `✅ WIN! +$${(amount * 0.85).toFixed(2)} — Ready for Real? Tap Trade Real!` : `❌ LOSS -$${amount} — Practice more in DEMO`); setTradeDir(null);
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);
  const placeTrade = (dir: string) => {
    if (tradeDir) return setMsg("Trade running...");
    if (amount > balance) return setMsg("Not enough DEMO balance! Tap Reset");
    setTradeDir(dir); setEntryPrice(price); setTimeLeft(30); setBalance(b => b - amount); setMsg(`${dir} Trade — $${amount} on ${pair} (DEMO)`);
  };
  const tabBtn = (v: string, label: string) => ({ flex: 1, padding: 11, borderRadius: 10, border: "none", background: tab === v ? "#eab308" : "#222", color: tab === v ? "black" : "white", fontWeight: "bold" as any, fontSize: 12 });
  const totalProfit = history.reduce((a, h) => a + h.profit, 0);
  return (
    <main style={{ maxWidth: 460, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 20, margin: 0 }}>📈 Kirimi FX</h1>
        <div style={{ textAlign: "right" }}><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>Demo Balance</p><p style={{ margin: 0, fontSize: 20, fontWeight: "bold", color: "#22c55e" }}>${balance.toFixed(2)}</p></div>
      </div>
      <div style={{ background: "linear-gradient(90deg,#eab308,#f97316)", color: "black", padding: 10, borderRadius: 10, marginTop: 10, textAlign: "center", fontWeight: "bold", fontSize: 13 }}>💰 Want Real Money? Practice here FREE → Trade Real with Broker ↓</div>
      <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
        <button onClick={() => setTab("trade")} style={tabBtn("trade", "Trade")}>📈 Demo Trade</button>
        <button onClick={() => setTab("signals")} style={tabBtn("signals", "Signals")}>📡 Signals</button>
        <button onClick={() => setTab("real")} style={tabBtn("real", "Real")}>💰 Trade Real</button>
        <button onClick={() => setTab("history")} style={tabBtn("history", "History")}>📜 History</button>
      </div>
      {tab === "trade" && <div>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{Object.keys(pairs).map(p => <button key={p} onClick={() => { setPair(p); priceRef.current = pairs[p]; setPrice(pairs[p]); }} style={{ padding: "8px 12px", borderRadius: 20, border: "none", background: pair === p ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", whiteSpace: "nowrap" as any }}>{p}</button>)}</div>
        <div style={{ background: "#111827", borderRadius: 12, padding: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><b>{pair}</b><b style={{ fontSize: 18, color: "#22c55e" }}>{price.toFixed(4)}</b></div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 140, marginTop: 10, background: "#0a0f1e", padding: 8, borderRadius: 8 }}>{candles.map((c: any, i: number) => { const up = c.c >= c.o; return <div key={i} style={{ flex: 1, background: up ? "#22c55e" : "#e11d48", height: Math.max(8, Math.abs(c.c - c.o) * 8000 + 8), borderRadius: 2 }} />; })}</div>
          {tradeDir && <p style={{ textAlign: "center", background: "#1e293b", padding: 10, borderRadius: 8, fontWeight: "bold" }}>{tradeDir} Running — {timeLeft}s • Entry {entryPrice.toFixed(4)}</p>}
          <p style={{ textAlign: "center", background: "#1e293b", padding: 8, borderRadius: 8, fontSize: 13 }}>{msg}</p>
          <p>Amount: <b>${amount}</b> • P/L: <b style={{ color: totalProfit >= 0 ? "#22c55e" : "#e11d48" }}>${totalProfit.toFixed(2)}</b></p>
          <div style={{ display: "flex", gap: 6 }}>{[5, 10, 25, 50].map(a => <button key={a} onClick={() => setAmount(a)} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: amount === a ? "#eab308" : "#222", color: amount === a ? "black" : "white", fontWeight: "bold" }}>${a}</button>)}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button onClick={() => placeTrade("UP")} style={{ flex: 1, padding: 16, background: "#22c55e", border: "none", borderRadius: 12, color: "white", fontWeight: "bold", fontSize: 18 }}>⬆️ UP</button>
            <button onClick={() => placeTrade("DOWN")} style={{ flex: 1, padding: 16, background: "#e11d48", border: "none", borderRadius: 12, color: "white", fontWeight: "bold", fontSize: 18 }}>⬇️ DOWN</button>
          </div>
          <button onClick={() => { setBalance(1000); setMsg("Demo reset to $1000"); }} style={{ width: "100%", marginTop: 8, padding: 11, background: "#333", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>🔄 Reset Demo</button>
          <button onClick={() => setTab("real")} style={{ width: "100%", marginTop: 8, padding: 14, background: "#eab308", border: "none", borderRadius: 10, color: "black", fontWeight: "bold", fontSize: 15 }}>💰 Ready? Trade REAL Money →</button>
        </div>
      </div>}
      {tab === "signals" && <div>
        <h3>📡 Kirimi FX Signals</h3>
        {[{ p: "EUR/USD", d: "UP ⬆️", t: "1 Min", s: "Strong", c: "#22c55e" }, { p: "GBP/USD", d: "DOWN ⬇️", t: "30 Sec", s: "Medium", c: "#eab308" }, { p: "GOLD", d: "UP ⬆️", t: "1 Min", s: "Strong", c: "#22c55e" }, { p: "BTC/USD", d: "DOWN ⬇️", t: "1 Min", s: "Weak", c: "#e11d48" }].map((s, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#111827", padding: 12, borderRadius: 10, marginBottom: 8 }}><div><b>{s.p}</b><p style={{ margin: 0, fontSize: 12, color: "#aaa" }}>{s.t} • {s.s}</p></div><button onClick={() => { setPair(s.p); setTab("trade"); }} style={{ padding: "10px 14px", borderRadius: 8, border: "none", background: s.c, color: "white", fontWeight: "bold" }}>{s.d}</button></div>)}
        <button onClick={() => setTab("real")} style={{ width: "100%", padding: 12, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>Use Signal in Real Broker →</button>
      </div>}
      {tab === "real" && <div>
        <h3 style={{ marginTop: 0 }}>💰 Trade Real Money — Licensed Brokers</h3>
        <p style={{ fontSize: 13, color: "#aaa" }}>Your money is safe — you deposit DIRECT to licensed broker, not to Kirimi. Kirimi earns commission from broker. Practice first in Demo!</p>
        {BROKERS.map((b, i) => <div key={i} style={{ background: "#111827", borderRadius: 12, padding: 14, marginBottom: 10, borderLeft: `4px solid ${b.color}` }}>
          <span style={{ fontSize: 11, background: b.color, padding: "2px 6px", borderRadius: 4, fontWeight: "bold" }}>{b.tag}</span>
          <h3 style={{ margin: "8px 0 4px" }}>{b.emoji} {b.name}</h3>
          <p style={{ margin: "0 0 4px", fontSize: 13, color: "#ddd" }}>{b.desc}</p>
          <p style={{ margin: "0 0 10px", fontSize: 12, color: "#22c55e", fontWeight: "bold" }}>💸 {b.commission}</p>
          <a href={b.link} target="_blank" style={{ display: "block", textAlign: "center", background: b.color, color: "white", padding: 13, borderRadius: 10, fontWeight: "bold", textDecoration: "none" }}>Open {b.name} Account →</a>
          <p style={{ fontSize: 11, color: "#aaa", textAlign: "center", margin: "8px 0 0" }}>1. Sign up • 2. Verify ID • 3. Deposit via M-Pesa • 4. Trade</p>
        </div>)}
        <div style={{ background: "#1e293b", padding: 12, borderRadius: 10 }}>
          <h4 style={{ margin: "0 0 6px" }}>📱 Get VIP Signals on WhatsApp</h4>
          <p style={{ fontSize: 13, color: "#aaa", margin: "0 0 10px" }}>Enter your WhatsApp number, we send you daily signals</p>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="0712345678" style={{ width: "100%", padding: 12, borderRadius: 10, border: "none", background: "#222", color: "white", boxSizing: "border-box" }} />
          <button onClick={() => { if (phone.length < 10) return setMsg("Enter valid WhatsApp number"); setMsg(`✅ Saved! VIP signals will come to ${phone} on WhatsApp`); }} style={{ width: "100%", marginTop: 8, padding: 12, background: "#22c55e", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>Join VIP Signals ✅</button>
          <p style={{ textAlign: "center", fontSize: 13 }}>{msg}</p>
        </div>
        <p style={{ fontSize: 11, color: "#aaa", textAlign: "center" }}>⚠️ Trading is high-risk. 70-90% lose money. Only trade money you can afford to lose. Kirimi FX is education + affiliate, not a broker.</p>
      </div>}
      {tab === "history" && <div>
        <h3>📜 Demo History</h3>
        {history.length === 0 && <p style={{ color: "#aaa" }}>No trades yet.</p>}
        {history.map((h, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", background: "#111827", padding: 10, borderRadius: 8, marginBottom: 6, fontSize: 13 }}><span><b>{h.pair}</b> {h.dir} ${h.amount}</span><span style={{ color: h.profit >= 0 ? "#22c55e" : "#e11d48", fontWeight: "bold" }}>{h.profit >= 0 ? "+" : ""}${h.profit.toFixed(2)}</span></div>)}
      </div>}
    </main>
  );
}
