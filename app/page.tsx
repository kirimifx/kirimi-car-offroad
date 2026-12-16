"use client";
import { useState } from "react";
export default function Home() {
  const [pair, setPair] = useState("OANDA:EURUSD");
  const [label, setLabel] = useState("EUR/USD");
  const [tab, setTab] = useState("trade");
  const [balance, setBalance] = useState(1000);
  const [amount, setAmount] = useState(10);
  const [msg, setMsg] = useState("LIVE TradingView Chart — Real Market");
  const PAIRS = [
    { tv: "OANDA:EURUSD", label: "EUR/USD" },
    { tv: "OANDA:GBPUSD", label: "GBP/USD" },
    { tv: "OANDA:USDJPY", label: "USD/JPY" },
    { tv: "OANDA:XAUUSD", label: "GOLD" },
    { tv: "BINANCE:BTCUSDT", label: "BTC/USD" },
    { tv: "OANDA:USDKES", label: "USD/KES" },
  ];
  const BROKERS = [
    { name: "Deriv", desc: "Binary + Forex • $5 Min • M-Pesa", color: "#e11d48", link: "https://track.deriv.com/_YOUR_DERIV_ID_/link" },
    { name: "Exness", desc: "Forex • Instant Withdraw • M-Pesa", color: "#2563eb", link: "https://one.exnessonelink.com/a/YOUR_EXNESS_CODE" },
    { name: "Pocket Option", desc: "Binary 30s • $5 Deposit", color: "#22c55e", link: "https://po.trade/register?YOUR_POCKET_CODE" },
  ];
  const trade = (dir: string) => {
    const win = Math.random() > 0.45;
    const p = win ? amount * 0.85 : -amount;
    setBalance(b => b + p);
    setMsg(win ? `✅ WIN +$${p.toFixed(2)} on ${label} ${dir}` : `❌ LOSS -$${amount} on ${label} ${dir}`);
  };
  const tabBtn = (v: string) => ({ flex: 1, padding: 11, borderRadius: 10, border: "none", background: tab === v ? "#eab308" : "#222", color: tab === v ? "black" : "white", fontWeight: "bold" as any, fontSize: 12 });
  return (
    <main style={{ maxWidth: 460, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}><h1 style={{ fontSize: 20, margin: 0 }}>📈 Kirimi FX <span style={{ fontSize: 10, background: "#22c55e", padding: "2px 6px", borderRadius: 4 }}>● LIVE</span></h1><b style={{ color: "#22c55e", fontSize: 18 }}>${balance.toFixed(2)}</b></div>
      <p style={{ textAlign: "center", fontSize: 13, color: "#aaa" }}>{msg}</p>
      <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
        <button onClick={() => setTab("trade")} style={tabBtn("trade")}>📈 Live Trade</button>
        <button onClick={() => setTab("real")} style={tabBtn("real")}>💰 Trade Real</button>
      </div>
      {tab === "trade" && <div>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{PAIRS.map(p => <button key={p.tv} onClick={() => { setPair(p.tv); setLabel(p.label); }} style={{ padding: "8px 12px", borderRadius: 20, border: "none", background: pair === p.tv ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", whiteSpace: "nowrap" as any }}>{p.label}</button>)}</div>
        <div style={{ background: "#111827", borderRadius: 12, padding: 10 }}>
          <b>{label} — LIVE TradingView</b>
          <iframe key={pair} src={`https://s.tradingview.com/widgetembed/?frameElementId=tradingview&symbol=${pair}&interval=1&hidesidetoolbar=0&hidetoptoolbar=0&symboledit=1&saveimage=1&toolbarbg=0a0f1e&studies=[]&theme=dark&style
