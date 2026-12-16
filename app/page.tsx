"use client";
import { useState, useEffect } from "react";

const PAIRS = ["OANDA:EURUSD", "OANDA:GBPUSD", "OANDA:XAUUSD"];

export default function Home() {
  const [pair, setPair] = useState(PAIRS[0]);
  const [livePrices, setLivePrices] = useState<any>({ EURUSD: 1.0668, GBPUSD: 1.2712, XAUUSD: 3658.00 });
  const [prevPrices, setPrevPrices] = useState<any>({ EURUSD: 1.0668, GBPUSD: 1.2712, XAUUSD: 3658.00 });
  const [lastUpdate, setLastUpdate] = useState("Connecting...");
  const [isLive, setIsLive] = useState(false);
  const [tickCount, setTickCount] = useState(0);

  useEffect(() => {
    const fetchLive = async () => {
      let updated: any = {};
      try { const r = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT"); const d = await r.json(); const p = parseFloat(d.price); if (p > 1000) updated.XAUUSD = p; } catch {}
      try { const r = await fetch("https://api.exchangerate.host/convert?from=EUR&to=USD&amount=1"); const d = await r.json(); const p = parseFloat(d.result); if (p > 0.5 && p < 2) updated.EURUSD = p; } catch {}
      try { const r = await fetch("https://api.exchangerate.host/convert?from=GBP&to=USD&amount=1"); const d = await r.json(); const p = parseFloat(d.result); if (p > 0.5 && p < 2) updated.GBPUSD = p; } catch {}
      if (Object.keys(updated).length > 0) {
        setPrevPrices((prev: any) => ({ ...prev, ...livePrices }));
        setLivePrices((prev: any) => ({ ...prev, ...updated }));
        setIsLive(true);
        setLastUpdate(new Date().toLocaleTimeString());
        setTickCount(c => c + 1);
      }
    };
    fetchLive();
    const iv = setInterval(fetchLive, 2000);
    return () => clearInterval(iv);
  }, []);

  const currentPair = pair.split(":")[1];
  const currentPrice = livePrices[currentPair];
  const prevPrice = prevPrices[currentPair] || currentPrice;
  const isUp = currentPrice >= prevPrice;
  const change = currentPrice - prevPrice;

  const chartUrl = "https://s.tradingview.com/widgetembed/?symbol=" + pair + "&interval=15&theme=dark&style=1&locale=en&hide_top_toolbar=false&hide_legend=false&save_image=false&calendar=false&hide_volume=false";

  const priceCard = (label: string, key: string, decimals: number) => {
    const p = livePrices[key];
    const pp = prevPrices[key] || p;
    const up = p >= pp;
    return (
      <div key={key} onClick={() => setPair("OANDA:" + key)} style={{ flex: 1, background: pair === "OANDA:" + key ? "#1e3a8a" : "#111827", padding: 10, borderRadius: 10, border: pair === "OANDA:" + key ? "2px solid #22c55e" : "1px solid #334155", cursor: "pointer", textAlign: "center" }}>
        <div style={{ fontSize: 11, color: "#94a3b8" }}>{label}</div>
        <div style={{ fontSize: 15, fontWeight: "bold", color: up ? "#22c55e" : "#ef4444" }}>{p.toFixed(decimals)} {up ? "▲" : "▼"}</div>
        <div style={{ fontSize: 10, color: isLive ? "#22c55e" : "#f59e0b" }}>{isLive ? "● LIVE" : "● CONNECTING..."}</div>
      </div>
    );
  };

  return (
    <main style={{ maxWidth: 500, margin: "0 auto", minHeight: "100vh", background: "#0a0f1e", color: "white", fontFamily: "sans-serif", padding: 8 }}>
      <style>{`@keyframes pulse { 0%{opacity:1} 50%{opacity:0.3} 100%{opacity:1} }`}</style>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "8px 4px" }}>
        <h1 style={{ fontSize: 18, margin: 0 }}>Kirimi FX</h1>
        <div style={{ background: isLive ? "#14532d" : "#78350f", padding: "5px 10px", borderRadius: 20, fontSize: 11, fontWeight: "bold", animation: "pulse 1.5s infinite" }}>
          {isLive ? "● LIVE" : "● CONNECTING"}
        </div>
      </div>

      <div style={{ background: "#111827", padding: 10, borderRadius: 12, border: "1px solid #22c55e", marginBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b style={{ fontSize: 16 }}>{currentPair} <span style={{ color: isUp ? "#22c55e" : "#ef4444" }}>{currentPrice.toFixed(currentPair === "XAUUSD" ? 2 : 5)}</span> {isUp ? "▲" : "▼"}</b>
          <span style={{ fontSize: 11, color: "#94a3b8" }}>Updated: {lastUpdate} | Ticks: {tickCount}</span>
        </div>
        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
          Change: <span style={{ color: isUp ? "#22c55e" : "#ef4444" }}>{isUp ? "+" : ""}{change.toFixed(currentPair === "XAUUSD" ? 2 : 5)}</span> | Refresh: Every 2 sec
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, margin: "8px 0" }}>
        {priceCard("EURUSD", "EURUSD", 5)}
        {priceCard("GBPUSD", "GBPUSD", 5)}
        {priceCard("XAUUSD", "XAUUSD", 2)}
      </div>

      <div style={{ display: "flex", gap: 6, margin: "8px 0" }}>
        {PAIRS.map((p) => (
          <button key={p} onClick={() => setPair(p)} style={{ flex: 1, padding: "8px 10px", borderRadius: 20, border: "none", background: pair === p ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", fontSize: 11 }}>
            {p.split(":")[1]} {pair === p ? "●" : ""}
          </button>
        ))}
      </div>

      <div style={{ background: "#000", borderRadius: 10, overflow: "hidden", border: "2px solid #334155" }}>
        <iframe key={pair} src={chartUrl} style={{ width: "100%", height: "70vh", border: "none" }} />
      </div>
    </main>
  );
}
