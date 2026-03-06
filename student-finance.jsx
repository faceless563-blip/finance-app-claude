import { useState, useEffect, useRef } from "react";

// ── helpers ──────────────────────────────────────────────────────────────────
const BDT = (n) => "৳" + Number(n || 0).toLocaleString("en-BD");
const today = () => new Date().toISOString().split("T")[0];
const daysLeft = (date) => {
  if (!date) return null;
  const diff = Math.ceil((new Date(date) - new Date()) / 86400000);
  return diff;
};

const FORTUNE = [
  "A chai saved is a chai earned. ☕",
  "Your future self is watching — spend wisely.",
  "Broke today, legend tomorrow. Keep saving.",
  "Every ৳10 saved is ৳10 closer to your dream laptop.",
  "Uni life is expensive. Your budget is your GPA for money.",
  "The best investment? Your own education. 📚",
  "Track it or lose it. Simple as that.",
  "Side hustle today, financial freedom tomorrow.",
  "Don't let FOMO drain your wallet.",
  "Small savings compound. Like interest. Like effort.",
];

const PERSONALITY = [
  { type: "The Planner 📋", desc: "You budget before spending. Rare breed.", color: "#4ade80" },
  { type: "The Impulsive Buyer 🛍️", desc: "Your cart is always full. Time to audit.", color: "#f87171" },
  { type: "The Saver 🏦", desc: "You save first, spend later. Respect.", color: "#60a5fa" },
  { type: "The Balancer ⚖️", desc: "You enjoy life but keep it in check.", color: "#fbbf24" },
];

const EXPENSE_CATS = ["Food/Mess", "Transport", "Textbooks", "Stationery", "Entertainment", "Clothing", "Health", "Phone/Data", "Coaching", "Other"];
const INCOME_CATS = ["Pocket Money", "Allowance", "Part-time Job", "Freelance", "Scholarship", "Gift", "Other"];

// ── styles ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#080c10", card: "#0d1117", border: "#1e2a38",
  gold: "#e8b84b", goldDim: "#a07c2a", text: "#e8edf2",
  muted: "#4a5568", green: "#4ade80", red: "#f87171",
  blue: "#60a5fa", orange: "#fb923c", purple: "#c084fc",
};

const inp = {
  background: "#0a0f15", border: `1px solid ${C.border}`, color: C.text,
  padding: "10px 13px", borderRadius: 8, fontSize: 13, outline: "none",
  fontFamily: "'DM Sans', sans-serif", width: "100%", boxSizing: "border-box",
};
const btn = (bg = C.gold, color = "#000") => ({
  background: bg, color, border: "none", padding: "10px 20px",
  borderRadius: 8, fontSize: 13, cursor: "pointer", fontWeight: 700,
  fontFamily: "'DM Sans', sans-serif", letterSpacing: 0.3,
});
const card = (extra = {}) => ({
  background: C.card, border: `1px solid ${C.border}`, borderRadius: 14,
  padding: 20, ...extra,
});
const tag = (color) => ({
  fontSize: 10, letterSpacing: 3, color, textTransform: "uppercase",
  fontFamily: "monospace", marginBottom: 10, display: "block",
});

// ── ring ─────────────────────────────────────────────────────────────────────
const Ring = ({ pct, color, size = 70, stroke = 7, label }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const fill = circ - (pct / 100) * circ;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1e2a38" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={fill} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.6s ease" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color }}>
        {label || `${Math.round(pct)}%`}
      </div>
    </div>
  );
};

// ── main ─────────────────────────────────────────────────────────────────────
export default function App() {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    const style = document.createElement("style");
    style.textContent = `
      * { box-sizing: border-box; }
      ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0d1117; }
      ::-webkit-scrollbar-thumb { background: #1e2a38; border-radius: 4px; }
      @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
      @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
      @keyframes pop { 0% { transform:scale(0.8); opacity:0; } 100% { transform:scale(1); opacity:1; } }
      .fadeUp { animation: fadeUp 0.4s ease forwards; }
      .hovbtn:hover { filter: brightness(1.15); transform: translateY(-1px); transition: all 0.15s; }
    `;
    document.head.appendChild(style);
  }, []);

  const [tab, setTab] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [fortune] = useState(FORTUNE[Math.floor(Math.random() * FORTUNE.length)]);
  const [personality, setPersonality] = useState(null);
  const [quizStep, setQuizStep] = useState(0);

  // data
  const [txns, setTxns] = useState([]);
  const [goals, setGoals] = useState([
    { id: 1, name: "New Laptop", emoji: "💻", target: 60000, saved: 12000, deadline: "2025-12-01" },
    { id: 2, name: "Admission Fees", emoji: "🎓", target: 25000, saved: 8000, deadline: "2025-08-01" },
  ]);
  const [borrows, setBorrows] = useState([]);
  const [bills, setBills] = useState([]);
  const [budget, setBudget] = useState({});
  const [allowance, setAllowance] = useState({ monthly: "", received: "" });

  // forms
  const [txForm, setTxForm] = useState({ type: "expense", category: "Food/Mess", amount: "", note: "", date: today() });
  const [goalForm, setGoalForm] = useState({ name: "", emoji: "🎯", target: "", saved: "", deadline: "" });
  const [borrowForm, setBorrowForm] = useState({ name: "", amount: "", type: "lent", note: "", date: today() });
  const [billForm, setBillForm] = useState({ name: "", amount: "", due: "", recurring: "monthly" });

  const notify = (msg, type = "ok") => { setToast({ msg, type }); setTimeout(() => setToast(null), 2800); };

  // derived
  const income = txns.filter(t => t.type === "income").reduce((s, t) => s + +t.amount, 0);
  const expense = txns.filter(t => t.type === "expense").reduce((s, t) => s + +t.amount, 0);
  const balance = income - expense;
  const expByCat = {};
  txns.filter(t => t.type === "expense").forEach(t => { expByCat[t.category] = (expByCat[t.category] || 0) + +t.amount; });
  const totalOwedToMe = borrows.filter(b => b.type === "lent").reduce((s, b) => s + +b.amount, 0);
  const totalIOwe = borrows.filter(b => b.type === "borrowed").reduce((s, b) => s + +b.amount, 0);
  const netWorth = balance + +allowance.received - totalIOwe;

  const healthScore = () => {
    let score = 50;
    if (balance > 0) score += 20;
    if (expense < income * 0.7) score += 15;
    if (goals.some(g => +g.saved > 0)) score += 10;
    if (totalIOwe === 0) score += 5;
    return Math.min(100, score);
  };
  const hs = healthScore();

  const addTxn = () => {
    if (!txForm.amount) return notify("Enter an amount!", "err");
    setTxns(t => [{ ...txForm, id: Date.now() }, ...t]);
    setTxForm(f => ({ ...f, amount: "", note: "" }));
    notify("Transaction added ✓");
  };
  const delTxn = (id) => { setTxns(t => t.filter(x => x.id !== id)); notify("Removed."); };

  const addGoal = () => {
    if (!goalForm.name || !goalForm.target) return notify("Fill name & target!", "err");
    setGoals(g => [...g, { ...goalForm, id: Date.now() }]);
    setGoalForm({ name: "", emoji: "🎯", target: "", saved: "", deadline: "" });
    notify("Goal added ✓");
  };
  const delGoal = (id) => { setGoals(g => g.filter(x => x.id !== id)); };
  const updateGoalSaved = (id, val) => setGoals(g => g.map(x => x.id === id ? { ...x, saved: val } : x));

  const addBorrow = () => {
    if (!borrowForm.name || !borrowForm.amount) return notify("Fill name & amount!", "err");
    setBorrows(b => [...b, { ...borrowForm, id: Date.now(), settled: false }]);
    setBorrowForm({ name: "", amount: "", type: "lent", note: "", date: today() });
    notify(borrowForm.type === "lent" ? "Recorded — they owe you!" : "Recorded — you owe them!");
  };
  const settleUp = (id) => { setBorrows(b => b.map(x => x.id === id ? { ...x, settled: true } : x)); notify("Settled up! 🎉"); };

  const addBill = () => {
    if (!billForm.name || !billForm.amount) return notify("Fill bill details!", "err");
    setBills(b => [...b, { ...billForm, id: Date.now(), paid: false }]);
    setBillForm({ name: "", amount: "", due: "", recurring: "monthly" });
    notify("Bill reminder added ✓");
  };
  const payBill = (id) => { setBills(b => b.map(x => x.id === id ? { ...x, paid: true } : x)); notify("Marked as paid ✓"); };

  const QUIZ = [
    { q: "When you get pocket money, you...", a: ["Spend immediately", "Budget it first", "Save most of it", "Split spend/save"] },
    { q: "You see a new phone on offer. You...", a: ["Buy now, regret later", "Check your budget first", "Ignore, saving for bigger goal", "Research then decide"] },
    { q: "End of month, you usually have...", a: ["Nothing left", "A little left", "Saved as planned", "Depends on the month"] },
    { q: "Your biggest expense is usually...", a: ["Food & snacks", "Clothes & gadgets", "Tuition/books", "Going out with friends"] },
    { q: "Your financial goal right now is...", a: ["None, just surviving", "Buy something specific", "Save for uni/future", "Earn more money"] },
  ];

  const [quizAnswers, setQuizAnswers] = useState([]);
  const handleQuiz = (ans) => {
    const updated = [...quizAnswers, ans];
    setQuizAnswers(updated);
    if (quizStep < QUIZ.length - 1) { setQuizStep(s => s + 1); }
    else {
      const idx = Math.floor(Math.random() * PERSONALITY.length);
      setPersonality(PERSONALITY[idx]);
    }
  };

  const TABS = [
    { id: "dashboard", label: "🏠", full: "Dashboard" },
    { id: "money", label: "💸", full: "Money" },
    { id: "goals", label: "🎯", full: "Goals" },
    { id: "friends", label: "👥", full: "Friends" },
    { id: "bills", label: "🔔", full: "Bills" },
    { id: "budget", label: "📊", full: "Budget" },
  ];

  const GOAL_EMOJIS = ["🎯", "💻", "📱", "🎓", "✈️", "🏠", "🚗", "💍", "🎮", "👟", "📚", "💰"];

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "'DM Sans', sans-serif", paddingBottom: 80 }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 16, right: 16, zIndex: 9999, padding: "12px 20px",
          background: toast.type === "err" ? "#7f1d1d" : "#052e16", color: "#fff",
          borderRadius: 10, fontSize: 13, fontWeight: 600, border: `1px solid ${toast.type === "err" ? C.red : C.green}`,
          boxShadow: "0 8px 32px rgba(0,0,0,0.6)", animation: "pop 0.2s ease",
        }}>{toast.type === "err" ? "⚠ " : "✓ "}{toast.msg}</div>
      )}

      {/* Header */}
      <div style={{ background: "#0a0f15", borderBottom: `1px solid ${C.border}`, padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: 4, color: C.goldDim, textTransform: "uppercase" }}>Student Finance</div>
          <div style={{ fontSize: 22, fontWeight: 900, fontFamily: "'Playfair Display', serif", color: C.gold, lineHeight: 1.2 }}>My Money 💰</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 10, color: C.muted, letterSpacing: 2 }}>BALANCE</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: balance >= 0 ? C.green : C.red }}>{BDT(balance)}</div>
        </div>
      </div>

      {/* Fortune banner */}
      <div style={{ background: "#0d1a0d", borderBottom: `1px solid #1a2e1a`, padding: "8px 20px", fontSize: 12, color: "#6ee7a0", fontStyle: "italic" }}>
        🥠 {fortune}
      </div>

      <div style={{ padding: "20px 16px", maxWidth: 720, margin: "0 auto" }}>

        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <div className="fadeUp">
            {/* Health score */}
            <div style={{ ...card(), marginBottom: 16, display: "flex", alignItems: "center", gap: 20 }}>
              <Ring pct={hs} color={hs > 70 ? C.green : hs > 40 ? C.orange : C.red} size={80} stroke={8} />
              <div>
                <span style={tag(C.gold)}>Financial Health</span>
                <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Playfair Display', serif" }}>
                  {hs > 70 ? "You're doing great! 🔥" : hs > 40 ? "Room to improve 📈" : "Time to budget 🚨"}
                </div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>Score: {hs}/100</div>
              </div>
            </div>

            {/* Stats grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              {[
                { label: "Income", val: income, color: C.green, icon: "↑" },
                { label: "Spent", val: expense, color: C.red, icon: "↓" },
                { label: "Owed to Me", val: totalOwedToMe, color: C.blue, icon: "👋" },
                { label: "I Owe", val: totalIOwe, color: C.orange, icon: "🤝" },
              ].map(s => (
                <div key={s.label} style={card()}>
                  <div style={{ fontSize: 10, color: C.muted, letterSpacing: 2, marginBottom: 6, textTransform: "uppercase" }}>{s.icon} {s.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{BDT(s.val)}</div>
                </div>
              ))}
            </div>

            {/* Allowance tracker */}
            <div style={{ ...card(), marginBottom: 16 }}>
              <span style={tag(C.purple)}>📬 Pocket Money / Allowance</span>
              <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>Monthly allowance</div>
                  <input type="number" placeholder="৳ amount" value={allowance.monthly}
                    onChange={e => setAllowance(a => ({ ...a, monthly: e.target.value }))} style={inp} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>Received so far</div>
                  <input type="number" placeholder="৳ amount" value={allowance.received}
                    onChange={e => setAllowance(a => ({ ...a, received: e.target.value }))} style={inp} />
                </div>
              </div>
              {allowance.monthly > 0 && (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.muted, marginBottom: 6 }}>
                    <span>Used: {BDT(expense)}</span>
                    <span>Left: {BDT(+allowance.received - expense)}</span>
                  </div>
                  <div style={{ background: "#1e2a38", borderRadius: 4, height: 8 }}>
                    <div style={{ width: `${Math.min(100, (expense / +allowance.monthly) * 100)}%`, background: expense > +allowance.monthly ? C.red : C.green, height: "100%", borderRadius: 4, transition: "width 0.5s" }} />
                  </div>
                </div>
              )}
            </div>

            {/* Savings goals preview */}
            <div style={{ ...card(), marginBottom: 16 }}>
              <span style={tag(C.blue)}>🎯 Active Goals</span>
              {goals.slice(0, 2).map(g => {
                const pct = Math.min(100, (+g.saved / +g.target) * 100);
                const dl = daysLeft(g.deadline);
                return (
                  <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                    <Ring pct={pct} color={pct >= 100 ? C.green : C.blue} size={56} stroke={6} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{g.emoji} {g.name}</div>
                      <div style={{ fontSize: 11, color: C.muted }}>{BDT(g.saved)} of {BDT(g.target)}</div>
                      {dl !== null && <div style={{ fontSize: 10, color: dl < 30 ? C.red : C.muted, marginTop: 2 }}>{dl > 0 ? `${dl} days left` : "Overdue!"}</div>}
                    </div>
                  </div>
                );
              })}
              {goals.length === 0 && <div style={{ color: C.muted, fontSize: 13 }}>No goals yet. Add one!</div>}
            </div>

            {/* Recent txns */}
            <div style={card()}>
              <span style={tag(C.gold)}>Recent Transactions</span>
              {txns.length === 0 ? <div style={{ color: C.muted, fontSize: 13, fontStyle: "italic" }}>None yet. Add your first!</div> :
                txns.slice(0, 5).map(t => (
                  <div key={t.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
                    <div>
                      <div style={{ fontSize: 13 }}>{t.category} {t.note && <span style={{ color: C.muted }}>— {t.note}</span>}</div>
                      <div style={{ fontSize: 10, color: C.muted }}>{t.date}</div>
                    </div>
                    <div style={{ fontWeight: 700, color: t.type === "income" ? C.green : C.red }}>
                      {t.type === "income" ? "+" : "-"}{BDT(t.amount)}
                    </div>
                  </div>
                ))}
            </div>

            {/* Personality quiz */}
            <div style={{ ...card({ marginTop: 16, borderColor: C.goldDim }) }}>
              <span style={tag(C.gold)}>🧠 Spending Personality</span>
              {!personality && quizStep < QUIZ.length ? (
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: C.text }}>{QUIZ[quizStep].q}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {QUIZ[quizStep].a.map(a => (
                      <button key={a} onClick={() => handleQuiz(a)} className="hovbtn" style={{ ...btn("#1e2a38", C.text), fontSize: 12, padding: "10px 12px", border: `1px solid ${C.border}`, borderRadius: 8 }}>{a}</button>
                    ))}
                  </div>
                  <div style={{ fontSize: 11, color: C.muted, marginTop: 10 }}>Question {quizStep + 1} of {QUIZ.length}</div>
                </div>
              ) : personality ? (
                <div style={{ textAlign: "center", padding: "10px 0", animation: "pop 0.3s ease" }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>🎉</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: personality.color, fontFamily: "'Playfair Display', serif" }}>{personality.type}</div>
                  <div style={{ fontSize: 13, color: C.muted, marginTop: 6 }}>{personality.desc}</div>
                  <button onClick={() => { setPersonality(null); setQuizStep(0); setQuizAnswers([]); }} style={{ ...btn("#1e2a38", C.muted), fontSize: 11, marginTop: 12, border: `1px solid ${C.border}` }}>Retake Quiz</button>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* MONEY (Income & Expenses) */}
        {tab === "money" && (
          <div className="fadeUp">
            <div style={{ ...card(), marginBottom: 16 }}>
              <span style={tag(C.gold)}>Add Transaction</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                <select value={txForm.type} onChange={e => setTxForm(f => ({ ...f, type: e.target.value, category: e.target.value === "income" ? "Pocket Money" : "Food/Mess" }))} style={inp}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
                <select value={txForm.category} onChange={e => setTxForm(f => ({ ...f, category: e.target.value }))} style={inp}>
                  {(txForm.type === "income" ? INCOME_CATS : EXPENSE_CATS).map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
                <input type="number" placeholder="Amount (৳)" value={txForm.amount} onChange={e => setTxForm(f => ({ ...f, amount: e.target.value }))} style={inp} />
                <input type="date" value={txForm.date} onChange={e => setTxForm(f => ({ ...f, date: e.target.value }))} style={inp} />
              </div>
              <input type="text" placeholder="Note (e.g. 'lunch at canteen')" value={txForm.note} onChange={e => setTxForm(f => ({ ...f, note: e.target.value }))} style={{ ...inp, marginBottom: 10 }} />
              <button onClick={addTxn} className="hovbtn" style={{ ...btn(), width: "100%" }}>Add Transaction</button>
            </div>

            {/* Category summary */}
            <div style={{ ...card(), marginBottom: 16 }}>
              <span style={tag(C.blue)}>Spending by Category</span>
              {Object.keys(expByCat).length === 0 ? <div style={{ color: C.muted, fontSize: 13 }}>No expenses yet.</div> :
                Object.entries(expByCat).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => {
                  const pct = (amt / expense) * 100;
                  return (
                    <div key={cat} style={{ marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                        <span>{cat}</span><span style={{ color: C.red }}>{BDT(amt)}</span>
                      </div>
                      <div style={{ background: "#1e2a38", borderRadius: 3, height: 5 }}>
                        <div style={{ width: `${pct}%`, background: C.blue, height: "100%", borderRadius: 3 }} />
                      </div>
                    </div>
                  );
                })}
            </div>

            <div style={card()}>
              <span style={tag(C.gold)}>All Transactions ({txns.length})</span>
              {txns.length === 0 ? <div style={{ color: C.muted, fontStyle: "italic", fontSize: 13 }}>Nothing yet.</div> :
                txns.map(t => (
                  <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{t.category} {t.note && <span style={{ color: C.muted, fontWeight: 400 }}>— {t.note}</span>}</div>
                      <div style={{ fontSize: 10, color: C.muted }}>{t.date} · {t.type}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontWeight: 700, color: t.type === "income" ? C.green : C.red }}>
                        {t.type === "income" ? "+" : "-"}{BDT(t.amount)}
                      </span>
                      <button onClick={() => delTxn(t.id)} style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.muted, padding: "3px 8px", borderRadius: 5, cursor: "pointer", fontSize: 11 }}>✕</button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* GOALS */}
        {tab === "goals" && (
          <div className="fadeUp">
            <div style={{ ...card(), marginBottom: 16 }}>
              <span style={tag(C.gold)}>New Savings Goal</span>
              <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                <select value={goalForm.emoji} onChange={e => setGoalForm(f => ({ ...f, emoji: e.target.value }))} style={{ ...inp, width: 70 }}>
                  {GOAL_EMOJIS.map(e => <option key={e}>{e}</option>)}
                </select>
                <input type="text" placeholder="Goal name (e.g. Laptop)" value={goalForm.name} onChange={e => setGoalForm(f => ({ ...f, name: e.target.value }))} style={{ ...inp, flex: 1 }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 10 }}>
                <input type="number" placeholder="Target ৳" value={goalForm.target} onChange={e => setGoalForm(f => ({ ...f, target: e.target.value }))} style={inp} />
                <input type="number" placeholder="Saved so far" value={goalForm.saved} onChange={e => setGoalForm(f => ({ ...f, saved: e.target.value }))} style={inp} />
                <input type="date" value={goalForm.deadline} onChange={e => setGoalForm(f => ({ ...f, deadline: e.target.value }))} style={inp} />
              </div>
              <button onClick={addGoal} className="hovbtn" style={{ ...btn(), width: "100%" }}>Add Goal</button>
            </div>

            {goals.map(g => {
              const pct = Math.min(100, (+g.saved / +g.target) * 100);
              const dl = daysLeft(g.deadline);
              const remaining = +g.target - +g.saved;
              return (
                <div key={g.id} style={{ ...card({ marginBottom: 14, borderColor: pct >= 100 ? C.green : C.border }) }}>
                  {pct >= 100 && <div style={{ textAlign: "center", fontSize: 22, marginBottom: 8 }}>🎉 Goal Reached!</div>}
                  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
                    <Ring pct={pct} color={pct >= 100 ? C.green : C.blue} size={72} stroke={7} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 16, fontWeight: 700, fontFamily: "'Playfair Display', serif" }}>{g.emoji} {g.name}</div>
                      <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{BDT(g.saved)} saved · {BDT(remaining)} to go</div>
                      {dl !== null && (
                        <div style={{ fontSize: 11, marginTop: 4, color: dl < 0 ? C.red : dl < 30 ? C.orange : C.muted }}>
                          {dl < 0 ? `${Math.abs(dl)} days overdue` : `${dl} days left`}
                        </div>
                      )}
                      {dl !== null && dl > 0 && remaining > 0 && (
                        <div style={{ fontSize: 11, color: C.purple, marginTop: 2 }}>
                          Save {BDT(Math.ceil(remaining / dl))}/day to reach it
                        </div>
                      )}
                    </div>
                    <button onClick={() => delGoal(g.id)} style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.muted, padding: "4px 9px", borderRadius: 5, cursor: "pointer", fontSize: 11, alignSelf: "flex-start" }}>✕</button>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 12, color: C.muted, whiteSpace: "nowrap" }}>Update saved:</span>
                    <input type="number" value={g.saved} onChange={e => updateGoalSaved(g.id, e.target.value)} style={{ ...inp, flex: 1 }} />
                  </div>
                </div>
              );
            })}
            {goals.length === 0 && <div style={{ color: C.muted, fontStyle: "italic" }}>No goals yet.</div>}
          </div>
        )}

        {/* FRIENDS (borrow/lend) */}
        {tab === "friends" && (
          <div className="fadeUp">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <div style={card()}>
                <div style={{ fontSize: 10, color: C.muted, letterSpacing: 2, marginBottom: 6 }}>OWED TO ME</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: C.green }}>{BDT(totalOwedToMe)}</div>
              </div>
              <div style={card()}>
                <div style={{ fontSize: 10, color: C.muted, letterSpacing: 2, marginBottom: 6 }}>I OWE</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: C.red }}>{BDT(totalIOwe)}</div>
              </div>
            </div>

            <div style={{ ...card(), marginBottom: 16 }}>
              <span style={tag(C.gold)}>Add Borrow / Lend</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <input type="text" placeholder="Friend's name" value={borrowForm.name} onChange={e => setBorrowForm(f => ({ ...f, name: e.target.value }))} style={inp} />
                <input type="number" placeholder="Amount ৳" value={borrowForm.amount} onChange={e => setBorrowForm(f => ({ ...f, amount: e.target.value }))} style={inp} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <select value={borrowForm.type} onChange={e => setBorrowForm(f => ({ ...f, type: e.target.value }))} style={inp}>
                  <option value="lent">I lent them money</option>
                  <option value="borrowed">I borrowed from them</option>
                </select>
                <input type="date" value={borrowForm.date} onChange={e => setBorrowForm(f => ({ ...f, date: e.target.value }))} style={inp} />
              </div>
              <input type="text" placeholder="Note (optional)" value={borrowForm.note} onChange={e => setBorrowForm(f => ({ ...f, note: e.target.value }))} style={{ ...inp, marginBottom: 8 }} />
              <button onClick={addBorrow} className="hovbtn" style={{ ...btn(), width: "100%" }}>Add Record</button>
            </div>

            {borrows.length === 0 ? <div style={{ color: C.muted, fontStyle: "italic", fontSize: 13 }}>No records yet.</div> :
              borrows.map(b => (
                <div key={b.id} style={{ ...card({ marginBottom: 10, opacity: b.settled ? 0.5 : 1, borderColor: b.settled ? C.border : b.type === "lent" ? C.green : C.red }) }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{b.name} {b.settled && <span style={{ fontSize: 11, color: C.green }}>✓ settled</span>}</div>
                      <div style={{ fontSize: 12, color: b.type === "lent" ? C.green : C.red }}>
                        {b.type === "lent" ? "Owes you" : "You owe"} {BDT(b.amount)}
                      </div>
                      {b.note && <div style={{ fontSize: 11, color: C.muted }}>{b.note}</div>}
                      <div style={{ fontSize: 10, color: C.muted }}>{b.date}</div>
                    </div>
                    {!b.settled && (
                      <button onClick={() => settleUp(b.id)} className="hovbtn" style={{ ...btn(C.green, "#000"), fontSize: 12, padding: "8px 14px" }}>Settle ✓</button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* BILLS */}
        {tab === "bills" && (
          <div className="fadeUp">
            <div style={{ ...card(), marginBottom: 16 }}>
              <span style={tag(C.gold)}>Add Bill Reminder</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <input type="text" placeholder="Bill name (e.g. Mobile recharge)" value={billForm.name} onChange={e => setBillForm(f => ({ ...f, name: e.target.value }))} style={inp} />
                <input type="number" placeholder="Amount ৳" value={billForm.amount} onChange={e => setBillForm(f => ({ ...f, amount: e.target.value }))} style={inp} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
                <input type="date" placeholder="Due date" value={billForm.due} onChange={e => setBillForm(f => ({ ...f, due: e.target.value }))} style={inp} />
                <select value={billForm.recurring} onChange={e => setBillForm(f => ({ ...f, recurring: e.target.value }))} style={inp}>
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                  <option value="once">One-time</option>
                </select>
              </div>
              <button onClick={addBill} className="hovbtn" style={{ ...btn(), width: "100%" }}>Add Bill</button>
            </div>

            {bills.length === 0 ? <div style={{ color: C.muted, fontStyle: "italic", fontSize: 13 }}>No bills added yet.</div> :
              bills.map(b => {
                const dl = daysLeft(b.due);
                const urgency = b.paid ? C.green : dl === null ? C.muted : dl < 0 ? C.red : dl <= 7 ? C.orange : C.green;
                return (
                  <div key={b.id} style={{ ...card({ marginBottom: 10, borderLeft: `3px solid ${urgency}`, borderColor: urgency }) }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{b.name} {b.paid && <span style={{ fontSize: 11, color: C.green }}>✓ paid</span>}</div>
                        <div style={{ fontSize: 13, color: urgency, fontWeight: 600 }}>{BDT(b.amount)}</div>
                        <div style={{ fontSize: 11, color: C.muted }}>{b.recurring} · due {b.due}</div>
                        {!b.paid && dl !== null && (
                          <div style={{ fontSize: 11, color: urgency, marginTop: 2 }}>
                            {dl < 0 ? `${Math.abs(dl)} days overdue!` : dl === 0 ? "Due today!" : `Due in ${dl} days`}
                          </div>
                        )}
                      </div>
                      {!b.paid && (
                        <button onClick={() => payBill(b.id)} className="hovbtn" style={{ ...btn(C.green, "#000"), fontSize: 12, padding: "8px 14px" }}>Paid ✓</button>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* BUDGET */}
        {tab === "budget" && (
          <div className="fadeUp">
            {/* Health */}
            <div style={{ ...card({ marginBottom: 16, textAlign: "center" }) }}>
              <span style={tag(C.gold)}>Budget Health Score</span>
              <div style={{ fontSize: 52, fontWeight: 900, fontFamily: "'Playfair Display', serif", color: hs > 70 ? C.green : hs > 40 ? C.orange : C.red }}>{hs}</div>
              <div style={{ fontSize: 13, color: C.muted }}>out of 100</div>
            </div>

            <div style={{ ...card(), marginBottom: 16 }}>
              <span style={tag(C.gold)}>Set Monthly Limits</span>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {EXPENSE_CATS.map(cat => (
                  <div key={cat}>
                    <div style={{ fontSize: 11, color: C.muted, marginBottom: 3 }}>{cat}</div>
                    <input type="number" placeholder="৳ limit" value={budget[cat] || ""} onChange={e => setBudget(b => ({ ...b, [cat]: e.target.value }))} style={inp} />
                  </div>
                ))}
              </div>
              <button onClick={() => notify("Budget saved ✓")} className="hovbtn" style={{ ...btn(), width: "100%", marginTop: 12 }}>Save Budget</button>
            </div>

            <div style={card()}>
              <span style={tag(C.blue)}>Spending vs Budget</span>
              {EXPENSE_CATS.map(cat => {
                const limit = +budget[cat] || 0;
                const spent = expByCat[cat] || 0;
                const over = limit > 0 && spent > limit;
                const pct = limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;
                return (
                  <div key={cat} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: C.text }}>{cat}</span>
                      <span>
                        <span style={{ color: over ? C.red : C.muted }}>{BDT(spent)}</span>
                        {limit > 0 && <span style={{ color: C.muted }}> / {BDT(limit)}</span>}
                        {over && <span style={{ color: C.red, fontSize: 10, marginLeft: 5 }}>OVER!</span>}
                        {limit > 0 && !over && pct > 80 && <span style={{ color: C.orange, fontSize: 10, marginLeft: 5 }}>⚠ Near limit</span>}
                      </span>
                    </div>
                    {limit > 0 && (
                      <div style={{ background: "#1e2a38", borderRadius: 3, height: 6 }}>
                        <div style={{ width: `${pct}%`, background: over ? C.red : pct > 80 ? C.orange : C.green, height: "100%", borderRadius: 3, transition: "width 0.4s" }} />
                      </div>
                    )}
                    {limit === 0 && <div style={{ fontSize: 10, color: "#2a3a4a" }}>No limit set</div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom nav */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, background: "#0a0f15",
        borderTop: `1px solid ${C.border}`, display: "flex", justifyContent: "space-around",
        padding: "10px 0 14px", zIndex: 100,
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: "transparent", border: "none", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
            color: tab === t.id ? C.gold : C.muted, transition: "color 0.2s",
          }}>
            <span style={{ fontSize: 20 }}>{t.label}</span>
            <span style={{ fontSize: 9, letterSpacing: 1, fontFamily: "monospace", textTransform: "uppercase" }}>{t.full}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
