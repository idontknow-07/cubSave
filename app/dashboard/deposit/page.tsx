"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FUNCTIONAL_COINS, DEPOSIT_ADDRESSES } from "@/lib/coins";
import { ArrowLeft, Copy, Check, ChevronRight } from "lucide-react";
import CoinIcon from "@/components/CoinIcon";

const STORAGE_KEY = "cv_deposit_draft";

export default function DepositPage() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [selectedCoin, setSelectedCoin] = useState<typeof FUNCTIONAL_COINS[0] | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [addresses, setAddresses] = useState<Record<string, string>>(DEPOSIT_ADDRESSES);

  useEffect(() => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    fetch("/api/addresses")
      .then((res) => res.json())
      .then((data) => {
        if (data && typeof data === "object") {
          setAddresses((prev) => ({ ...prev, ...data }));
        }
      })
      .catch((err) => console.error("Failed to fetch addresses:", err));
  }, []);

  const address = selectedCoin ? addresses[selectedCoin.network] || DEPOSIT_ADDRESSES[selectedCoin.network] || "" : "";

  const copy = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const submit = async () => {
    if (!selectedCoin) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "deposit",
          coin: selectedCoin.coin,
          network: selectedCoin.network,
          amount: 0,
          address,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to submit deposit notice. Please try again.");
        return;
      }
      setStep(2);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const back = () => {
    if (step === 0) { router.back(); return; }
    if (step === 1) {
      setStep(0);
      setSelectedCoin(null);
      setCopied(false);
      setError("");
    }
  };

  const totalSteps = 2;

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "16px 16px 100px", background: "var(--bg)", minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        {step < 2 && (
          <button
            onClick={back}
            style={{ width: 38, height: 38, borderRadius: 11, background: "var(--card)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
          >
            <ArrowLeft size={18} color="var(--text)" />
          </button>
        )}
        <h1 style={{ fontSize: 17, fontWeight: 800, color: "var(--text)", lineHeight: 1.2 }}>
          {step === 2 ? "Deposit Initiated" : "Deposit Crypto"}
        </h1>
      </div>

      {/* Progress bar */}
      {step < 2 && (
        <div style={{ display: "flex", gap: 6, marginBottom: 28 }}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: 3, borderRadius: 99, background: i <= step ? "var(--accent)" : "var(--card)", transition: "background 0.3s" }} />
          ))}
        </div>
      )}

      {/* Step 0 — Select coin */}
      {step === 0 && (
        <div className="fade-up">
          <p style={{ fontSize: 14, color: "var(--text-3)", marginBottom: 20, fontWeight: 500 }}>
            Select the coin you want to deposit
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {FUNCTIONAL_COINS.map(coin => (
              <button
                key={`${coin.coin}-${coin.network}`}
                onClick={() => {
                  setSelectedCoin(coin);
                  setCopied(false);
                  setError("");
                  setStep(1);
                }}
                style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 14, background: "var(--card)", border: "1px solid var(--border)", cursor: "pointer", textAlign: "left", transition: "border-color 0.15s" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = "var(--border-2)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"}
              >
                <CoinIcon symbol={coin.symbol} size={44} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: 15, color: "var(--text)" }}>{coin.coin}</p>
                  <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 2 }}>{coin.network}</p>
                </div>
                <ChevronRight size={16} color="var(--text-3)" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 1 — Address + confirm */}
      {step === 1 && selectedCoin && (
        <div className="fade-up">
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 16px", borderRadius: 12, background: "var(--card)", border: "1px solid var(--border)", marginBottom: 20 }}>
            <CoinIcon symbol={selectedCoin.symbol} size={32} />
            <div>
              <p style={{ fontWeight: 700, fontSize: 14, color: "var(--text)" }}>{selectedCoin.coin}</p>
              <p style={{ fontSize: 11, color: "var(--text-3)" }}>{selectedCoin.network}</p>
            </div>
          </div>

          <p style={{ fontSize: 14, color: "var(--text-2)", marginBottom: 20 }}>
            Send <strong style={{ color: "var(--text)" }}>{selectedCoin.symbol}</strong> to this address
          </p>

          <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "14px 16px", borderRadius: 12, background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", marginBottom: 20 }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span>
            <p style={{ fontSize: 13, color: "#d97706", lineHeight: 1.6 }}>
              Only send <strong>{selectedCoin.coin}</strong> via <strong>{selectedCoin.network}</strong> to this address. Sending the wrong asset results in permanent loss.
            </p>
          </div>

          <div style={{ padding: "18px 20px", borderRadius: 14, background: "var(--card)", border: "1px solid var(--border)", marginBottom: 20 }}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.10em", color: "var(--text-3)", marginBottom: 10 }}>
              {selectedCoin.network} Deposit Address
            </p>
            <p style={{ fontSize: 13, fontFamily: "monospace", color: "var(--text)", wordBreak: "break-all", lineHeight: 1.7, marginBottom: 14 }}>
              {address || "Address unavailable"}
            </p>
            <button
              onClick={copy}
              disabled={!address}
              style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                padding: "11px 0", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: address ? "pointer" : "not-allowed",
                background: copied ? "var(--accent-dim)" : "var(--card-hover)",
                color: copied ? "var(--accent)" : "var(--text-2)",
                border: `1px solid ${copied ? "rgba(21,163,92,0.25)" : "var(--border)"}`,
                opacity: address ? 1 : 0.5,
                transition: "all 0.15s",
              }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? "Address Copied!" : "Copy Address"}
            </button>
          </div>

          {error && (
            <p style={{ fontSize: 13, color: "var(--loss)", marginBottom: 14, textAlign: "center", fontWeight: 600 }}>
              {error}
            </p>
          )}

          <button className="btn btn-primary" onClick={submit} disabled={loading || !address}>
            {loading
              ? <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", animation: "spin 0.8s linear infinite" }} />
                  Processing…
                </span>
              : "I've Sent the Payment"
            }
          </button>
        </div>
      )}

      {/* Step 2 — Done */}
      {step === 2 && (
        <div className="fade-up" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", paddingTop: 48 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24, boxShadow: "0 0 40px var(--accent-glow)" }}>
            <Check size={36} color="#fff" strokeWidth={3} />
          </div>
          <h2 style={{ fontSize: 26, fontWeight: 900, color: "var(--text)", letterSpacing: "-0.02em", marginBottom: 10 }}>Deposit Initiated</h2>
          <p style={{ fontSize: 14, color: "var(--text-2)", lineHeight: 1.7, maxWidth: 280, marginBottom: 36 }}>
            Your deposit is being processed. Your balance will update shortly — no action needed.
          </p>
          <button
            className="btn btn-primary"
            style={{ maxWidth: 280, width: "100%" }}
            onClick={() => router.replace("/dashboard")}
          >
            Back to Wallet
          </button>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
