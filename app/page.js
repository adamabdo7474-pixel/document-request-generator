"use client";
import { useState, useRef, useEffect } from "react";

const CLIENT_TYPES = [
  { id: "individual", label: "Individual (1040)", icon: "👤", desc: "W-2 employees, freelancers, retirees" },
  { id: "married_joint", label: "Married Filing Jointly", icon: "👫", desc: "Joint filers with combined income" },
  { id: "sole_prop", label: "Sole Proprietor (Sched C)", icon: "🏪", desc: "Self-employed, single-member LLC" },
  { id: "s_corp", label: "S-Corporation (1120S)", icon: "🏢", desc: "Pass-through entity with shareholders" },
  { id: "partnership", label: "Partnership (1065)", icon: "🤝", desc: "Multi-member LLCs, partnerships" },
  { id: "c_corp", label: "C-Corporation (1120)", icon: "🏛️", desc: "Standard corporations" },
  { id: "trust", label: "Trust / Estate (1041)", icon: "📜", desc: "Revocable, irrevocable, estate" },
  { id: "nonprofit", label: "Nonprofit (990)", icon: "💚", desc: "501(c)(3) and other tax-exempt orgs" },
];

const INCOME_SOURCES = [
  "Employment (W-2)", "Self-employment / Freelance", "Rental properties",
  "Investments (stocks, bonds, crypto)", "Retirement distributions",
  "Social Security", "Business income (K-1)", "Foreign income",
];

const SITUATIONS = [
  "Bought or sold a home", "Had a child or dependent change",
  "Made large charitable donations", "Sold investments or crypto",
  "Started or closed a business", "Received an inheritance",
  "Had medical expenses over $5K", "Paid student loan interest",
  "Worked in multiple states", "Made estimated tax payments",
];

function TypewriterText({ text, speed = 20 }) {
  const [displayed, setDisplayed] = useState("");
  const idx = useRef(0);
  useEffect(() => {
    setDisplayed("");
    idx.current = 0;
    const interval = setInterval(() => {
      if (idx.current < text.length) {
        setDisplayed(text.slice(0, idx.current + 1));
        idx.current++;
      } else clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);
  return displayed;
}

function ChecklistItem({ item, index, visible }) {
  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(12px)",
      transition: `all 0.4s ease ${index * 0.06}s`,
      padding: "20px 24px",
      background: "rgba(255,255,255,0.6)",
      backdropFilter: "blur(8px)",
      borderRadius: "12px",
      border: "1px solid rgba(0,0,0,0.06)",
      marginBottom: "12px",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
        <div style={{
          width: "22px", height: "22px", borderRadius: "6px",
          border: "2px solid #1a1a2e", flexShrink: 0, marginTop: "2px",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ fontSize: "11px", opacity: 0.3 }}>✓</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: "'DM Sans', sans-serif", fontWeight: 600,
            fontSize: "15px", color: "#1a1a2e", marginBottom: "6px", lineHeight: 1.3,
          }}>{item.name}</div>
          <div style={{
            fontFamily: "'DM Sans', sans-serif", fontSize: "13.5px",
            color: "#555", lineHeight: 1.6,
          }}>{item.description}</div>
          {item.tip && (
            <div style={{
              marginTop: "8px", padding: "8px 12px",
              background: "rgba(16,185,129,0.07)", borderRadius: "8px",
              fontSize: "12.5px", color: "#047857",
              fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5,
            }}>💡 {item.tip}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [step, setStep] = useState(0);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedIncome, setSelectedIncome] = useState([]);
  const [selectedSituations, setSelectedSituations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checklist, setChecklist] = useState(null);
  const [showItems, setShowItems] = useState(false);
  const [email, setEmail] = useState("");
  const [emailCaptured, setEmailCaptured] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);
  const [loadingMsg, setLoadingMsg] = useState(0);
  const resultsRef = useRef(null);

  const loadingMessages = [
    "Analyzing return type requirements...",
    "Identifying applicable forms and schedules...",
    "Writing plain-language descriptions...",
    "Adding tips your clients will actually read...",
  ];

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingMsg((p) => (p + 1) % loadingMessages.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [loading]);

  const toggleItem = (item, list, setList) => {
    setList((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const generate = async () => {
    setLoading(true);
    setError(null);
    setLoadingMsg(0);

    const typeLabel = CLIENT_TYPES.find((t) => t.id === selectedType)?.label;

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientType: typeLabel,
          incomeSources: selectedIncome,
          situations: selectedSituations,
        }),
      });

      if (!res.ok) throw new Error("API error");

      const parsed = await res.json();
      if (parsed.error) throw new Error(parsed.error);

      setChecklist(parsed);
      setStep(3);
      setTimeout(() => setShowItems(true), 200);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 400);
    } catch (err) {
      console.error(err);
      setError("Something went wrong generating the checklist. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!checklist) return;
    let text = `DOCUMENT REQUEST CHECKLIST\n${"=".repeat(40)}\n\n`;
    checklist.categories.forEach((cat) => {
      text += `\n${cat.title.toUpperCase()}\n${"-".repeat(30)}\n`;
      cat.items.forEach((item) => {
        text += `\n☐ ${item.name}\n  ${item.description}\n`;
        if (item.tip) text += `  💡 ${item.tip}\n`;
      });
    });
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleEmailSubmit = () => {
    if (email && email.includes("@")) setEmailCaptured(true);
  };

  const totalItems = checklist
    ? checklist.categories.reduce((sum, c) => sum + c.items.length, 0)
    : 0;

  const pillBtn = (label, active, onClick) => (
    <button onClick={onClick} style={{
      padding: "8px 16px", borderRadius: "100px",
      border: active ? "2px solid #1a1a2e" : "2px solid rgba(0,0,0,0.1)",
      background: active ? "#1a1a2e" : "rgba(255,255,255,0.7)",
      color: active ? "#fff" : "#444",
      fontSize: "13px", fontWeight: 500, cursor: "pointer",
      transition: "all 0.2s", backdropFilter: "blur(8px)",
      fontFamily: "'DM Sans', sans-serif",
    }}>{label}</button>
  );

  return (
    <div style={{
      minHeight: "100vh", background: "#FAFAF8",
      fontFamily: "'DM Sans', sans-serif", position: "relative", overflow: "hidden",
    }}>
      {/* Grid texture */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.03) 1px, transparent 0)",
        backgroundSize: "32px 32px",
      }} />
      {/* Accent blob */}
      <div style={{
        position: "fixed", top: "-20%", right: "-10%", width: "600px", height: "600px",
        borderRadius: "50%", pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)",
      }} />

      <div style={{
        position: "relative", zIndex: 1, maxWidth: "720px",
        margin: "0 auto", padding: "48px 24px 80px",
      }}>
        {/* Header */}
        <div style={{ marginBottom: "48px", textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "8px",
            padding: "6px 16px", background: "rgba(16,185,129,0.08)",
            borderRadius: "100px", marginBottom: "20px", fontSize: "12.5px",
            fontWeight: 600, color: "#047857", letterSpacing: "0.5px", textTransform: "uppercase",
          }}>
            <span style={{ fontSize: "14px" }}>✦</span> Free Tool
          </div>
          <h1 style={{
            fontFamily: "'Fraunces', serif", fontSize: "clamp(28px, 5vw, 42px)",
            fontWeight: 700, color: "#1a1a2e", lineHeight: 1.15,
            margin: "0 0 16px", letterSpacing: "-0.5px",
          }}>
            Document Request<br />Generator
          </h1>
          <p style={{
            fontSize: "16px", color: "#666", lineHeight: 1.6,
            maxWidth: "520px", margin: "0 auto",
          }}>
            Generate plain-language document checklists your clients will
            actually understand. No jargon, no confusion, fewer follow-ups.
          </p>
        </div>

        {/* Step 1: Client Type */}
        <div style={{ marginBottom: "40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
            <div style={{
              width: "28px", height: "28px", borderRadius: "50%",
              background: "#1a1a2e", color: "#fff",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "13px", fontWeight: 700,
            }}>1</div>
            <span style={{ fontSize: "15px", fontWeight: 600, color: "#1a1a2e" }}>
              Select client type
            </span>
          </div>
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "10px",
          }}>
            {CLIENT_TYPES.map((type) => (
              <button key={type.id} onClick={() => {
                setSelectedType(type.id);
                if (step < 1) setStep(1);
              }} style={{
                padding: "16px", textAlign: "left", cursor: "pointer",
                background: selectedType === type.id ? "#1a1a2e" : "rgba(255,255,255,0.7)",
                color: selectedType === type.id ? "#fff" : "#1a1a2e",
                border: selectedType === type.id ? "2px solid #1a1a2e" : "2px solid rgba(0,0,0,0.08)",
                borderRadius: "12px", transition: "all 0.2s",
                backdropFilter: "blur(8px)", fontFamily: "'DM Sans', sans-serif",
              }}>
                <div style={{ fontSize: "20px", marginBottom: "6px" }}>{type.icon}</div>
                <div style={{ fontSize: "13.5px", fontWeight: 600, marginBottom: "3px" }}>{type.label}</div>
                <div style={{ fontSize: "11.5px", opacity: 0.65, lineHeight: 1.4 }}>{type.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Income Sources */}
        {step >= 1 && (
          <div style={{ marginBottom: "40px", animation: "fadeSlideIn 0.4s ease" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
              <div style={{
                width: "28px", height: "28px", borderRadius: "50%",
                background: "#1a1a2e", color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "13px", fontWeight: 700,
              }}>2</div>
              <span style={{ fontSize: "15px", fontWeight: 600, color: "#1a1a2e" }}>
                Income sources <span style={{ fontWeight: 400, color: "#999" }}>(select all that apply)</span>
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {INCOME_SOURCES.map((src) =>
                pillBtn(src, selectedIncome.includes(src), () => {
                  toggleItem(src, selectedIncome, setSelectedIncome);
                  if (step < 2) setStep(2);
                })
              )}
            </div>
          </div>
        )}

        {/* Step 3: Situations */}
        {step >= 1 && (
          <div style={{ marginBottom: "40px", animation: "fadeSlideIn 0.4s ease 0.1s both" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
              <div style={{
                width: "28px", height: "28px", borderRadius: "50%",
                background: "#1a1a2e", color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "13px", fontWeight: 700,
              }}>3</div>
              <span style={{ fontSize: "15px", fontWeight: 600, color: "#1a1a2e" }}>
                Special situations this year <span style={{ fontWeight: 400, color: "#999" }}>(optional)</span>
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {SITUATIONS.map((sit) =>
                pillBtn(sit, selectedSituations.includes(sit), () =>
                  toggleItem(sit, selectedSituations, setSelectedSituations)
                )
              )}
            </div>
          </div>
        )}

        {/* Generate Button */}
        {step >= 1 && !checklist && (
          <div style={{ textAlign: "center", marginBottom: "48px", animation: "fadeSlideIn 0.4s ease 0.2s both" }}>
            <button onClick={generate} disabled={loading} style={{
              padding: "16px 48px", color: "#fff", border: "none",
              borderRadius: "14px", fontSize: "16px", fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.3px",
              transition: "all 0.3s",
              background: loading ? "#555" : "linear-gradient(135deg, #1a1a2e, #2d2d44)",
              boxShadow: loading ? "none" : "0 4px 24px rgba(26,26,46,0.25)",
              transform: loading ? "scale(0.98)" : "scale(1)",
            }}>
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{
                    display: "inline-block", width: "16px", height: "16px",
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderTopColor: "#fff", borderRadius: "50%",
                    animation: "spin 0.8s linear infinite",
                  }} />
                  <TypewriterText text={loadingMessages[loadingMsg]} speed={20} />
                </span>
              ) : "Generate Document Checklist →"}
            </button>
            {error && <p style={{ color: "#dc2626", fontSize: "14px", marginTop: "12px" }}>{error}</p>}
          </div>
        )}

        {/* Results */}
        {checklist && (
          <div ref={resultsRef}>
            <div style={{
              padding: "20px 24px", borderRadius: "16px", marginBottom: "24px",
              background: "linear-gradient(135deg, #1a1a2e, #2d2d44)", color: "#fff",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexWrap: "wrap", gap: "12px",
            }}>
              <div>
                <div style={{
                  fontFamily: "'Fraunces', serif", fontSize: "22px",
                  fontWeight: 700, marginBottom: "4px",
                }}>{totalItems} documents needed</div>
                <div style={{ fontSize: "13px", opacity: 0.7, lineHeight: 1.5 }}>
                  {checklist.summary}
                </div>
              </div>
              <button onClick={() => {
                setChecklist(null); setShowItems(false);
                setStep(1); setEmailCaptured(false);
              }} style={{
                padding: "10px 18px", background: "rgba(255,255,255,0.12)",
                color: "#fff", border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: "10px", fontSize: "13px", fontWeight: 600,
                cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              }}>Start Over</button>
            </div>

            {checklist.categories.map((cat, ci) => (
              <div key={ci} style={{ marginBottom: "32px" }}>
                <h3 style={{
                  fontFamily: "'Fraunces', serif", fontSize: "18px",
                  fontWeight: 600, color: "#1a1a2e", margin: "0 0 14px 4px",
                  display: "flex", alignItems: "center", gap: "8px",
                }}>
                  <span style={{
                    width: "8px", height: "8px", borderRadius: "50%",
                    background: "#10B981", display: "inline-block",
                  }} />
                  {cat.title}
                  <span style={{
                    fontSize: "13px", fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 400, color: "#999",
                  }}>({cat.items.length})</span>
                </h3>
                {cat.items.map((item, ii) => (
                  <ChecklistItem key={ii} item={item} index={ci * 3 + ii} visible={showItems} />
                ))}
              </div>
            ))}

            {/* Email gate */}
            <div style={{
              padding: "32px", background: "rgba(255,255,255,0.7)",
              backdropFilter: "blur(12px)", borderRadius: "16px",
              border: "2px solid rgba(0,0,0,0.06)", textAlign: "center", marginTop: "32px",
            }}>
              {!emailCaptured ? (
                <>
                  <div style={{
                    fontFamily: "'Fraunces', serif", fontSize: "20px",
                    fontWeight: 600, color: "#1a1a2e", marginBottom: "8px",
                  }}>Copy this checklist</div>
                  <p style={{
                    fontSize: "14px", color: "#666", marginBottom: "20px", lineHeight: 1.5,
                  }}>
                    Enter your email to unlock copy &amp; export — we&apos;ll also
                    notify you when the full automated collection tool launches.
                  </p>
                  <div style={{ display: "flex", gap: "8px", maxWidth: "420px", margin: "0 auto" }}>
                    <input type="email" value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleEmailSubmit()}
                      placeholder="you@yourfirm.com"
                      style={{
                        flex: 1, padding: "12px 16px", borderRadius: "10px",
                        border: "2px solid rgba(0,0,0,0.1)", fontSize: "14px",
                        fontFamily: "'DM Sans', sans-serif", outline: "none", background: "#fff",
                      }}
                    />
                    <button onClick={handleEmailSubmit} style={{
                      padding: "12px 24px", background: "#1a1a2e", color: "#fff",
                      border: "none", borderRadius: "10px", fontSize: "14px",
                      fontWeight: 600, cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap",
                    }}>Unlock</button>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: "28px", marginBottom: "8px" }}>✅</div>
                  <div style={{
                    fontFamily: "'Fraunces', serif", fontSize: "20px",
                    fontWeight: 600, color: "#1a1a2e", marginBottom: "16px",
                  }}>You&apos;re on the list!</div>
                  <button onClick={handleCopy} style={{
                    padding: "14px 36px", color: "#fff", border: "none",
                    borderRadius: "12px", fontSize: "15px", fontWeight: 600,
                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                    transition: "all 0.3s", boxShadow: "0 4px 16px rgba(26,26,46,0.2)",
                    background: copied ? "#10B981" : "linear-gradient(135deg, #1a1a2e, #2d2d44)",
                  }}>
                    {copied ? "Copied to clipboard! ✓" : "Copy Full Checklist"}
                  </button>
                  <p style={{ fontSize: "13px", color: "#999", marginTop: "12px" }}>
                    Paste into an email, Google Doc, or client portal
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        button:hover { filter: brightness(1.05); }
        input::placeholder { color: #aaa; }
      `}</style>
    </div>
  );
}
