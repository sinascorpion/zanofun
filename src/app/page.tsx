"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowDownUp,
  Rocket,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { ZanoFunLogo } from "@/components/ZanoFunLogo";
import { connectZanoCompanion, ConnectedWallet, deployConfidentialAsset } from "@/lib/zano";

const SWAP_ASSETS = [
  { id: "ZANO", name: "Zano (Native L1)", badge: "Native" },
  { id: "fUSD", name: "Freedom Dollar (fUSD)", badge: "Confidential" },
  { id: "USDT-TRC20", name: "USDT (Tron TRC-20)", badge: "Bridge" },
  { id: "USDT-ERC20", name: "USDT (Ethereum ERC-20)", badge: "Bridge" },
  { id: "USDC", name: "USD Coin (USDC)", badge: "Bridge" },
  { id: "ETH", name: "Ethereum (ETH)", badge: "Bridge" },
  { id: "BTC", name: "Bitcoin (BTC)", badge: "Bridge" },
];

export default function ZanoFunPage() {
  const [activeTab, setActiveTab] = useState<"launch" | "swap">("launch");
  const [wallet, setWallet] = useState<ConnectedWallet | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  const [tokenName, setTokenName] = useState("Zano Pepe");
  const [ticker, setTicker] = useState("ZPEPE");
  const [supply, setSupply] = useState("1000000000");
  const [decimals, setDecimals] = useState("4");
  const [logoUrl, setLogoUrl] = useState("");
  const [description, setDescription] = useState("Privacy-first community meme token on Zano.");
  const [deploying, setDeploying] = useState(false);
  const [deployResult, setDeployResult] = useState<{ txHash?: string; assetId?: string } | null>(null);
  const [deployError, setDeployError] = useState<string | null>(null);

  const [fromAsset, setFromAsset] = useState("USDT-TRC20");
  const [toAsset, setToAsset] = useState("fUSD");
  const [swapAmount, setSwapAmount] = useState("100");
  const [destAddress, setDestAddress] = useState("");
  const [freedomLive, setFreedomLive] = useState<boolean | null>(null);
  const [swapping, setSwapping] = useState(false);
  const [swapResult, setSwapResult] = useState<string | null>(null);
  const [swapError, setSwapError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/freedom-swap")
      .then((r) => r.json())
      .then((d) => setFreedomLive(Boolean(d?.live)))
      .catch(() => setFreedomLive(false));
  }, []);

  async function handleConnect() {
    setConnecting(true);
    setWalletError(null);
    const res = await connectZanoCompanion();
    setConnecting(false);
    if (res.wallet) {
      setWallet(res.wallet);
      if (res.wallet.address && !destAddress) {
        setDestAddress(res.wallet.address);
      }
    } else {
      setWalletError(res.error || "Could not connect to Zano Companion");
    }
  }

  async function handleDeploy() {
    setDeploying(true);
    setDeployError(null);
    setDeployResult(null);

    const metaInfo = logoUrl.trim()
      ? JSON.stringify({ description: description.trim(), logo: logoUrl.trim() })
      : description.trim();

    const res = await deployConfidentialAsset({
      fullName: tokenName.trim() || "My Zano Meme",
      ticker: (ticker.trim() || "MEME").toUpperCase(),
      supply: Number(supply) || 1000000,
      decimals: Number(decimals) || 4,
      metaInfo,
    });

    setDeploying(false);
    if (res.txHash || res.assetId) {
      setDeployResult({ txHash: res.txHash, assetId: res.assetId });
    } else {
      setDeployError(res.error || "Could not deploy asset.");
    }
  }

  function flipSwapAssets() {
    setFromAsset(toAsset);
    setToAsset(fromAsset);
  }

  async function handleInAppSwap() {
    if (!destAddress.trim()) {
      setSwapError("Please connect Zano Companion or enter a destination address.");
      return;
    }
    setSwapping(true);
    setSwapError(null);
    setSwapResult(null);
    try {
      const res = await fetch("/api/freedom-swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from: fromAsset,
          to: toAsset,
          amount: Number(swapAmount) || 0,
          destinationAddress: destAddress.trim(),
        }),
      });
      const json = await res.json();
      if (json.ok) {
        setSwapResult(JSON.stringify(json.data, null, 2));
      } else {
        setSwapError(json.error || "Swap route could not be initiated.");
      }
    } catch {
      setSwapError("Network error while contacting Freedom Swap API.");
    } finally {
      setSwapping(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070B14]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <ZanoFunLogo />
          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/sinascorpion/zanofun"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ZanoFun GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
            </a>
            <a
              href="https://x.com/sina_133"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (Twitter)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <button
              onClick={handleConnect}
              disabled={connecting}
              className="inline-flex items-center gap-2 rounded-xl border border-pink-500/40 bg-pink-500/15 px-4 py-2 text-sm font-medium text-pink-200 transition hover:bg-pink-500/25 disabled:opacity-60 cursor-pointer"
            >
              <Wallet className="h-4 w-4 text-sky-400" />
              {connecting
                ? "Connecting..."
                : wallet
                ? wallet.alias || `${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}`
                : "Connect Zano Companion"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        {/* Hero */}
        <section className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/10 px-3.5 py-1 text-xs font-medium text-pink-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Confidential Meme Launchpad &amp; Multi-Asset Swap on Zano
          </div>
          <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Launch{" "}
            <span className="bg-gradient-to-r from-sky-400 via-indigo-400 to-pink-400 bg-clip-text text-transparent">
              Private Meme Tokens
            </span>{" "}
            &amp; Swap Instantly.
          </h1>

          {walletError && (
            <div className="mx-auto mt-4 max-w-xl rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              {walletError}
            </div>
          )}

          {/* Mode Tabs */}
          <div className="mt-7 inline-flex rounded-2xl border border-white/10 bg-[#0D1322] p-1.5">
            <button
              onClick={() => setActiveTab("launch")}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition cursor-pointer ${
                activeTab === "launch"
                  ? "bg-gradient-to-r from-sky-500 via-indigo-500 to-pink-500 text-white shadow-lg"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Rocket className="h-4 w-4" />
              Launch Meme Token
            </button>
            <button
              onClick={() => setActiveTab("swap")}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition cursor-pointer ${
                activeTab === "swap"
                  ? "bg-gradient-to-r from-sky-500 via-indigo-500 to-pink-500 text-white shadow-lg"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <ArrowDownUp className="h-4 w-4" />
              Multi-Asset Swap
            </button>
          </div>
        </section>

        {activeTab === "launch" ? (
          <section className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D1322]/90 p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-pink-400" />
                  Confidential Asset Config
                </h2>
                <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs text-slate-400">
                  Zano L1
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Token Name
                  </label>
                  <input
                    type="text"
                    value={tokenName}
                    onChange={(e) => setTokenName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Ticker Symbol
                  </label>
                  <input
                    type="text"
                    value={ticker}
                    onChange={(e) => setTicker(e.target.value.toUpperCase())}
                    className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white uppercase focus:border-pink-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Max Supply
                  </label>
                  <input
                    type="number"
                    value={supply}
                    onChange={(e) => setSupply(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Decimals
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="12"
                    value={decimals}
                    onChange={(e) => setDecimals(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-pink-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Logo Image URL (Optional, e.g. ImgBB)
                </label>
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://i.ibb.co/..."
                  className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-pink-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Description / Meta Info
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-pink-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-pink-500/25 bg-[#0D1322]/90 p-6 shadow-2xl flex flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-pink-300">
                    Token Preview
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    Confidential Asset
                  </span>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#070B14] p-5 text-center">
                  {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logoUrl}
                      alt={tokenName || "Token Logo"}
                      className="mx-auto mb-3 h-16 w-16 rounded-full object-cover border border-pink-500/40"
                    />
                  ) : (
                    <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-sky-500/20 via-indigo-500/20 to-pink-500/20 border border-pink-500/30 text-lg font-bold text-pink-300">
                      {(ticker || "ZN").slice(0, 3)}
                    </div>
                  )}

                  <h3 className="text-xl font-bold text-white">{tokenName || "My Zano Meme"}</h3>
                  <p className="text-xs font-mono text-pink-300 mt-0.5">
                    ${(ticker || "MEME").toUpperCase()}
                  </p>
                  <p className="mt-3 text-xs text-slate-400 line-clamp-2">{description}</p>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-white/5 p-2.5 text-xs">
                    <div>
                      <span className="block text-[10px] text-slate-400">Supply</span>
                      <span className="font-semibold text-white">
                        {Number(supply || 0).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Decimals</span>
                      <span className="font-semibold text-white">{decimals || "4"}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  onClick={handleDeploy}
                  disabled={deploying}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-pink-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  <Rocket className="h-4 w-4" />
                  {deploying ? "Deploying on Zano..." : "Deploy on Zano Network"}
                </button>

                {deployError && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                    {deployError}
                  </div>
                )}

                {deployResult && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200 space-y-1">
                    <p className="font-semibold">Asset deployed on Zano!</p>
                    {deployResult.assetId && (
                      <p className="break-all font-mono text-[11px]">
                        Asset ID: {deployResult.assetId}
                      </p>
                    )}
                    {deployResult.txHash && (
                      <p className="break-all font-mono text-[11px]">
                        TX: {deployResult.txHash}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : (
          <section className="mx-auto max-w-lg rounded-2xl border border-indigo-500/30 bg-[#0D1322]/95 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">In-App Multi-Asset Swap</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  freedomLive
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-sky-500/15 text-sky-300"
                }`}
              >
                {freedomLive ? "API Online" : "Freedom Swap"}
              </span>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-white/10 bg-[#070B14] p-4">
                <label className="mb-1.5 block text-xs text-slate-400">From</label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    value={swapAmount}
                    onChange={(e) => setSwapAmount(e.target.value)}
                    className="w-full bg-transparent text-2xl font-bold text-white focus:outline-none"
                  />
                  <select
                    value={fromAsset}
                    onChange={(e) => setFromAsset(e.target.value)}
                    className="rounded-xl border border-white/10 bg-[#0D1322] px-3 py-2 text-sm text-white focus:outline-none"
                  >
                    {SWAP_ASSETS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={flipSwapAssets}
                  className="rounded-full border border-white/10 bg-[#070B14] p-2 text-slate-300 hover:text-white transition cursor-pointer"
                  aria-label="Flip swap assets"
                >
                  <ArrowDownUp className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#070B14] p-4">
                <label className="mb-1.5 block text-xs text-slate-400">To</label>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-lg font-medium text-slate-300">
                    {swapAmount || "0"} {toAsset} (est.)
                  </span>
                  <select
                    value={toAsset}
                    onChange={(e) => setToAsset(e.target.value)}
                    className="rounded-xl border border-white/10 bg-[#0D1322] px-3 py-2 text-sm text-white focus:outline-none"
                  >
                    {SWAP_ASSETS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#070B14] p-3">
                <label className="mb-1 block text-[11px] text-slate-400">
                  Destination Address (Zano / Receiver)
                </label>
                <input
                  type="text"
                  value={destAddress}
                  onChange={(e) => setDestAddress(e.target.value)}
                  placeholder="Connect Zano Companion or paste Zx... address"
                  className="w-full bg-transparent font-mono text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
                />
              </div>

              <button
                onClick={handleInAppSwap}
                disabled={swapping}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-pink-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {swapping ? "Initiating Swap..." : "Swap Directly via API"}
              </button>

              {swapError && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  {swapError}
                </div>
              )}

              {swapResult && (
                <pre className="max-h-48 overflow-auto rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 font-mono text-[11px] text-emerald-200">
                  {swapResult}
                </pre>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">
        ZanoFun | Open-Source Ecosystem Contribution for{" "}
        <a
          href="https://zano.org"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-300 hover:text-white underline"
        >
          Zano.org
        </a>
      </footer>
    </div>
  );
}
