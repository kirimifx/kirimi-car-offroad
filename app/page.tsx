"use client";
import { useState, useEffect, useRef } from "react";
export default function Home() {
  const [tab, setTab] = useState("trade");
  const [balance, setBalance] = useState(1000);
  const [pair, setPair] = useState("EURUSD");
  const [amount, setAmount] = useState(10);
  const [timeLeft, setTimeLeft] = useState(0);
  const [tradeDir, setTradeDir] = useState<any>(null);
  const [entryPrice, setEntryPrice] = useState(0);
  const [livePrice, setLivePrice] = useState(1.0845);
  const [history, setHistory] = useState<any[]>([]);
  const [msg, setMsg] = useState("LIVE Chart from TradingView — Real Market");
  const [phone, setPhone] = useState("");
  const chartRef = useRef<any>(null);
  const PAIRS: any = {
    "EURUSD": { tv: "OANDA:EURUSD", label: "EUR/USD", price: 1.0845 },
    "GBPUSD": { tv: "OANDA:GBPUSD", label: "GBP/USD", price: 1.2710 },
    "USDJPY": { tv: "OANDA:USDJPY", label: "USD/JPY", price: 151.20 },
    "XAUUSD": { tv: "OANDA:XAUUSD", label: "GOLD", price: 2335 },
    "BTCUSD": { tv: "BINANCE:BTCUSDT", label: "BTC/USD", price: 67450 },
    "USDKES": { tv: "OANDA:USDKES", label: "USD/KES", price: 129.50 },
  };
  const BROKERS = [
    { name: "Deriv", desc: "Binary + Forex • $5 Min • M-Pesa", color: "#e11d48", emoji: "🔴", link: "https://track.deriv.com/_YOUR_DERIV_ID_/link", tag: "BEST FOR BINARY" },
    { name: "Exness", desc: "Forex • Instant Withdraw • M-Pesa", color: "#2563eb", emoji: "🔵", link: "https://one.exnessonelink.com/a/YOUR_EXNESS_CODE", tag: "BEST FOR FOREX" },
    { name: "Pocket Option", desc: "Binary 30s • $5 Deposit", color: "#22c55e", emoji: "🟢", link: "https://po.trade/register?YOUR_POCKET_CODE", tag: "EASY BINARY" },
  ];
  // Load TradingView Live Chart
  useEffect(() => {
    const loadTV = () => {
      if (!(
