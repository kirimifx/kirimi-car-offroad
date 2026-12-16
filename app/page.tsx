"use client";
import { useState, useEffect } from "react";

const PAIRS = ["EURUSD", "GBPUSD", "XAUUSD"] as const;
type Pair = (typeof PAIRS)[number];
type Prices = Record<Pair, number>;

const START: Prices = { EURUSD: 1.0668, GBPUSD: 1.2712, XAUUSD: 3658.0 };
const STALE_MS = 6000; // show DELAYED if no successful update for 6 seconds

export default function Home() {
  const [pair, setPair] = useState<Pair>("EURUSD");
  // current and prev are updated together, so they can never drift apart
  const [prices, setPrices] = useState<{ current: Prices; prev: Prices }>({
    current: START,
    prev: START,
  });
  const [lastUpdate, setLastUpdate] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    const fetchLive = async () => {
      const updated: Partial<Prices> = {};

      try {
        const r = await fetch("https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT");
        const d = await r.json();
        const p = parseFloat(d.price);
        if (p > 1000) updated.XAUUSD = p;
      } catch {}

      try {
        const r = await fetch("https://api.exchangerate.host/convert?from=EUR&to=USD&amount=1");
        const d = await r.json();
        const p = parseFloat(d.result);
        if (p > 0.5 && p < 2) updated.EURUSD = p;
      } catch {}

      try {
        const r = await fetch("https://api.exchangerate.host/convert?from=GBP&to=USD&amount=1");
        const d = await r.json();
        const p = parseFloat(d.result);
        if (p > 0.5 && p < 2) updated.GBPUSD = p;
      } catch {}

      if (Object.keys(updated).length > 0) {
        setPrices((s) => {
          // for each price that changed, remember its value before this update
          const prev = { ...s.prev };
          for (const k of Object.keys(updated) as Pair[]) prev[k] = s.current[k];
          return { prev, current: { ...s.current, ...updated } as Prices };
        });
        setLastUpdate(Date.now());
        setTicks((c) => c + 1);
      }
    };

    fetchLive();
    const fetchTimer = setInterval(fetchLive, 2000);
    const clockTimer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(fetchTimer);
      clearInterval(clockTimer);
    };
  }, []);

  const isLive = lastUpdate !== null && now - lastUpdate < STALE_MS;
  const decimals = (p: Pair) => (p === "XAUUSD" ? 2 : 5);
  const currentPrice = prices.current[pair];
  const change = currentPrice - prices.prev[pair];
  const isUp = change >= 0;

  const chartUrl =
    "https://s.tradingview.com/widgetembed/?symbol=OANDA:" +
    pair +
    "&interval=15&theme=dark&style=1&locale=en&hide_top_toolbar=false&hide_legend=false&save_image=false&calendar=false&hide_volume=false";

  const badge = isLive ? "● LIVE" : lastUpdate === null ? "● CONNECTING" : "● DELAYED";
  const badgeColor = isLive ? "#14532d" : "#78350f";

  return (
    <main style={{ maxWidth: 500, margin: "0 auto", minHeight: "100vh", background: "#0a0f1e", color: "white", fontFamily: "sans-serif", padding: 8 }}>
      <style>{`@keyframes pulse { 0%{opacity:1} 50%{opacity:0.3} 100%{opacity:1} }`}</style>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "8px 4px" }}>
        <h1 style={{ fontSize: 18, margin: 0 }}>Kirimi FX</h1>
        <div style={{ background: badgeColor, padding: "5px 10px", borderRadius: 20, fontSize: 11, fontWeight: "bold", animation: isLive ? "pulse 1.5s infinite" : "none" }}>
          {badge}
        </div>
      </div>

      <div style={{ background: "#111827", padding: 10, borderRadius: 12, border: "1px solid #22c55e", marginBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b style={{ fontSize: 16 }}>
            {pair}{" "}
            <span style={{ color: isUp ? "#22c55e" : "#ef4444" }}>
              {currentPrice.toFixed(decimals(pair))} {isUp ? "▲" : "▼"}
            </span>
          </b>
          <span style={{ fontSize: 11, color: "#94a3b8" }}>
            {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : "..."} | Ticks: {ticks}
          </span>
        </div>
        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
          Last change: <span style={{ color: isUp ? "#22c55e" : "#ef4444" }}>{isUp ? "+" : ""}{change.toFixed(decimals(pair))}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, margin: "8px 0" }}>
        {PAIRS.map((p) => {
          const up = prices.current[p] >= prices.prev[p];
          return (
            <div key={p} onClick={() => setPair(p)} style={{ flex: 1, background: pair === p ? "#1e3a8a" : "#111827", padding: 10, borderRadius: 10, border: pair === p ? "2px solid #22c55e" : "1px solid #334155", cursor: "pointer", textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{p}</div>
              <div style={{ fontSize: 15, fontWeight: "bold", color: up ? "#22c55e" : "#ef4444" }}>
                {prices.current[p].toFixed(decimals(p))} {up ? "▲" : "▼"}
              </div>
            </div>
          );
        })}
      </div>

      <p style={{ fontSize: 11, color: "#94a3b8", margin: "4px 4px 8px" }}>
        Sources: EURUSD and GBPUSD from exchangerate.host. XAUUSD from Binance PAXGUSDT, a gold-backed token that tracks gold but is not spot XAUUSD. The chart is TradingView's own data and may differ slightly from these numbers.
      </p>

      <div style={{ display: "flex", gap: 6, margin: "8px 0" }}>
        {PAIRS.map((p) => (
          <button key={p} onClick={() => setPair(p)} style={{ flex: 1, padding: "8px 10px", borderRadius: 20, border: "none", background: pair === p ? "#2563eb" : "#1e293b", color: "white", fontWeight: "bold", fontSize: 11 }}>
            {p} {pair === p ? "●" : ""}
          </button>
        ))}
      </div>

      <div style={{ background: "#000", borderRadius: 10, overflow: "hidden", border: "2px solid #334155" }}>
        <iframe key={pair} src={chartUrl} style={{ width: "100%", height: "70vh", border: "none" }} />
      </div>
    </main>
  );
}
