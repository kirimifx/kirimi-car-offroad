"use client";
import { useState } from "react";
export default function Home() {
  const [pair, setPair] = useState("OANDA:EURUSD");
  const [label, setLabel] = useState("EUR/USD");
  const [tab, setTab] = useState("trade");
  const [balance, setBalance] = useState(1000);
  const [amount, setAmount] = useState(10);
  const [msg, setMsg] = useState("LIVE TradingView Chart - Real Market");
  const PAIRS = [
    { tv: "OANDA:EURUSD", label: "EUR/USD" },
    { tv: "OANDA:GBPUSD", label: "GBP/USD" },
    { tv: "OANDA:USDJPY", label: "USD/JPY" },
    { tv: "OANDA:XAUUSD", label: "GOLD" },
    { tv: "BINANCE:BTCUSDT", label: "BTC/USD" },
    { tv: "OANDA:USDKES", label: "USD/KES" },
  ];
  const BROKERS = [
    { name: "Deriv", desc: "Binary + Forex - $5 Min - M-Pesa", color: "#e11d48", link: "https://track.deriv.com/_YOUR_ID_/link" },
    { name: "Exness", desc: "Forex - Instant Withdraw - M-Pesa", color: "#2563eb", link: "https://one.exnessonelink.com/a/YOUR_CODE" },
    { name: "Pocket Option", desc: "Binary 30s - $5 Deposit", color: "#22c55e", link: "https://po.trade/register?YOUR_CODE" },
  ];
  const trade = (dir: string) => {
    const win = Math.random() > 0.45;
    const p = win ? amount * 0.85 : -amount;
    setBalance(b => b + p);
    setMsg(win ? `WIN +$${p.toFixed(2)} on ${label} ${dir}` : `LOSS -$${amount} on ${label} ${dir}`);
  };
  const tabBtn = (v: string) => ({ flex: 1, padding: 11, borderRadius: 10, border: "none", background: tab === v ? "#eab308" : "#222", color: tab === v ? "black" : "white", fontWeight: "bold" as any, fontSize: 12 });
  return (
    <main style={{ maxWidth: 460, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}><h1 style={{ fontSize: 20, margin: 0 }}>Kirimi FX <span style={{ fontSize: 10, background: "#22c55e", padding: "2px 6px", borderRadius: 4 }}>LIVE</span></h1><b style={{ color: "#22c55e", fontSize: 18 }}>${balance.toFixed(2)}</b></div>
      <p style={{ textAlign: "center", fontSize: 13, color: "#aaa" }}>{msg}</p>
      <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
        <button onClick={() => setTab("trade")} style={tabBtn("trade")}>Live Trade</button>
        <button onClick={() => setTab("real")} style={tabBtn("real")}>Trade Real</button>
      </div>
      {tab === "trade" && <div>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{PAIRS.map(p => <button key={p.tv} onClick={() => { setPair(p.tv); setLabel(p.label); }} style={{ padding: "8px 12px", borderRadius: 20, border: "none", background: pair === p.tv ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", whiteSpace: "nowrap" as any }}>{p.label}</button>)}</div>
        <div style={{ background: "#111827", borderRadius: 12, padding: 10 }}>
          <b>{label} - LIVE TradingView</b>
          <iframe key={pair} src={"https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=1&theme=dark&style=1"} style={{ width: "100%", height: 380, border: "none", borderRadius: 8, marginTop: 8 }} />
          <p style={{ fontSize: 11, color: "#aaa", textAlign: "center" }}>Live chart by TradingView - Pinch to zoom</p>
          <p>Amount: <b>${amount}</b></p>
          <div style={{ display: "flex", gap: 6 }}>{[5, 10, 25, 50].map(a => <button key={a} onClick={() => setAmount(a)} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: amount === a ? "#eab308" : "#222", color: amount === a ? "black" : "white", fontWeight: "bold" }}>${a}</button>)}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button onClick={() => trade("UP")} style={{ flex: 1, padding: 16, background: "#22c55e", border: "none", borderRadius: 12, color: "white", fontWeight: "bold", fontSize: 18 }}>UP</button>
            <button onClick={() => trade("DOWN")} style={{ flex: 1, padding: 16, background: "#e11d48", border: "none", borderRadius: 12, color: "white", fontWeight: "bold", fontSize: 18 }}>DOWN</button>
          </div>
          <button onClick={() => setTab("real")} style={{ width: "100%", marginTop: 8, padding: 13, background: "#eab308", border: "none", borderRadius: 10, color: "black", fontWeight: "bold" }}>Trade This LIVE with Real Money</button>
        </div>
      </div>}
      {tab === "real" && <div>
        <h3>Trade Real - Licensed Brokers</h3>
        {BROKERS.map((b, i) => <div key={i} style={{ background: "#111827", borderRadius: 12, padding: 14, marginBottom: 10, borderLeft: "4px solid " + b.color }}><h3 style={{ margin: "0 0 4px" }}>{b.name}</h3><p style={{ margin: "0 0 10px", fontSize: 13 }}>{b.desc}</p><a href={b.link} target="_blank" style={{ display: "block", textAlign: "center", background: b.color, color: "white", padding: 13, borderRadius: 10, fontWeight: "bold", textDecoration: "none" }}>Open {b.name}</a></div>)}
      </div>}
      <p style={{ fontSize: 11, color: "#aaa", textAlign: "center" }}>Live chart by TradingView. Demo in app. Real via broker.</p>
    </main>
  );
}
