"use client";
import { useState } from "react";
export default function Home() {
  const [pair, setPair] = useState("OANDA:EURUSD");
  const [label, setLabel] = useState("EUR/USD");
  const [tf, setTf] = useState("15");
  const [style, setStyle] = useState("1");
  const [showTools, setShowTools] = useState(true);
  const PAIRS = [
    { tv: "OANDA:EURUSD", label: "EUR/USD" },
    { tv: "OANDA:GBPUSD", label: "GBP/USD" },
    { tv: "OANDA:USDJPY", label: "USD/JPY" },
    { tv: "OANDA:GBPJPY", label: "GBP/JPY" },
    { tv: "OANDA:AUDUSD", label: "AUD/USD" },
    { tv: "OANDA:USDCAD", label: "USD/CAD" },
    { tv: "OANDA:XAUUSD", label: "GOLD" },
    { tv: "OANDA:XAGUSD", label: "SILVER" },
    { tv: "BINANCE:BTCUSDT", label: "BTC/USD" },
    { tv: "BINANCE:ETHUSDT", label: "ETH/USD" },
    { tv: "OANDA:USDKES", label: "USD/KES" },
    { tv: "OANDA:EURKES", label: "EUR/KES" },
  ];
  const TFS = [
    { v: "1", l: "1m" },
    { v: "5", l: "5m" },
    { v: "15", l: "15m" },
    { v: "30", l: "30m" },
    { v: "60", l: "1H" },
    { v: "240", l: "4H" },
    { v: "D", l: "1D" },
    { v: "W", l: "1W" },
  ];
  const STYLES = [
    { v: "1", l: "Candles" },
    { v: "0", l: "Bars" },
    { v: "2", l: "Line" },
    { v: "3", l: "Area" },
  ];
  const src = "https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=" + tf + "&theme=dark&style=" + style + "&timezone=Africa/Nairobi&withdateranges=1&hide_side_toolbar=0&allow_symbol_change=1";
  return (
    <main style={{ maxWidth: 500, margin: "0 auto", background: "#0a0f1e", minHeight: "100vh", color: "white", fontFamily: "sans-serif", padding: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 19, margin: 0 }}>Kirimi FX - Chart Analysis</h1>
        <span style={{ fontSize: 10, background: "#22c55e", padding: "3px 7px", borderRadius: 4, fontWeight: "bold" }}>LIVE</span>
      </div>
      <p style={{ margin: "4px 0 8px", fontSize: 12, color: "#aaa" }}>{label} - {TFS.find(t => t.v === tf)?.l} - {STYLES.find(s => s.v === style)?.l} - Nairobi Time</p>
      {showTools && <div>
        <p style={{ margin: "6px 0 4px", fontSize: 12, color: "#eab308", fontWeight: "bold" }}>PAIR - Tap to change chart:</p>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{PAIRS.map(p => <button key={p.tv} onClick={() => { setPair(p.tv); setLabel(p.label); }} style={{ padding: "9px 13px", borderRadius: 20, border: "none", background: pair === p.tv ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", whiteSpace: "nowrap" as any, fontSize: 13 }}>{p.label}</button>)}</div>
        <p style={{ margin: "6px 0 4px", fontSize: 12, color: "#eab308", fontWeight: "bold" }}>TIMEFRAME:</p>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 6 }}>{TFS.map(t => <button key={t.v} onClick={() => setTf(t.v)} style={{ padding: "9px 14px", borderRadius: 10, border: "none", background: tf === t.v ? "#eab308" : "#1e293b", color: tf === t.v ? "black" : "white", fontWeight: "bold" }}>{t.l}</button>)}</div>
        <p style={{ margin: "6px 0 4px", fontSize: 12, color: "#eab308", fontWeight: "bold" }}>CHART TYPE:</p>
        <div style={{ display: "flex", gap: 6 }}>{STYLES.map(s => <button key={s.v} onClick={() => setStyle(s.v)} style={{ flex: 1, padding: 9, borderRadius: 10, border: "none", background: style === s.v ? "#22c55e" : "#1e293b", color: "white", fontWeight: "bold", fontSize: 13 }}>{s.l}</button>)}</div>
      </div>}
      <button onClick={() => setShowTools(!showTools)} style={{ width: "100%", margin: "10px 0 8px", padding: 10, background: "#333", border: "none", borderRadius: 10, color: "white", fontWeight: "bold" }}>{showTools ? "Hide Tools - Full Chart" : "Show Tools - Change Pair / Time"}</button>
      <div style={{ background: "#000", borderRadius: 12, overflow: "hidden" }}>
        <iframe key={pair + tf + style} src={src} style={{ width: "100%", height: showTools ? 480 : 620, border: "none", display: "block" }} />
      </div>
      <div style={{ background: "#111827", borderRadius: 10, padding: 10, marginTop: 8, fontSize: 12 }}>
        <b>How to Analyse like a Pro:</b><br />
        1. Start on <b>1D / 4H</b> - See trend (Up or Down?)<br />
        2. Go to <b>15m / 5m</b> - Find entry<br />
        3. Use TradingView tools on left - Draw trendline, Support / Resistance<br />
        4. Pinch to zoom, drag to move chart<br />
        5. Tap chart top - Add RSI, MA, Bollinger
      </div>
      <a href="https://track.deriv.com/_YOUR_ID_/link" target="_blank" style={{ display: "block", textAlign: "center", background: "#eab308", color: "black", padding: 13, borderRadius: 10, fontWeight: "bold", textDecoration: "none", marginTop: 8 }}>Trade This Analysis on Deriv - Real Money</a>
      <p style={{ fontSize: 11, color: "#aaa", textAlign: "center" }}>Live chart by TradingView. Analysis only, not financial advice.</p>
    </main>
  );
}
