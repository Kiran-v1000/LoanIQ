import { useState } from 'react';
import api from '../api/client';

export default function Advisor() {
  const [form, setForm] = useState({ principal: 5000000, rate: 8.5, tenure: 240 });
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const r = form.rate / 12 / 100;
  const emi = (form.principal * r * Math.pow(1 + r, form.tenure)) / (Math.pow(1 + r, form.tenure) - 1);
  const totalInterest = emi * form.tenure - form.principal;

  const ask = async (e) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    const q = question.trim();
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setQuestion('');
    setLoading(true);
    try {
      const { data } = await api.post('/ai/advice', {
        principal: form.principal,
        rate: form.rate,
        tenure: form.tenure,
        emi: emi.toFixed(0),
        totalInterest: totalInterest.toFixed(0),
        question: q
      });
      setMessages((m) => [...m, { role: 'ai', text: data.advice }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'ai', text: 'Sorry, something went wrong. ' + (err.response?.data?.error || '') }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900">AI Loan Advisor</h1>
      <div className="card grid grid-cols-3 gap-4">
        <Field label="Principal (₹)" value={form.principal} onChange={(v) => setForm({ ...form, principal: +v })} />
        <Field label="Rate (% p.a.)" value={form.rate} step="0.05" onChange={(v) => setForm({ ...form, rate: +v })} />
        <Field label="Tenure (months)" value={form.tenure} onChange={(v) => setForm({ ...form, tenure: +v })} />
      </div>
      <div className="card min-h-64 space-y-4">
        {messages.length === 0 && (
          <p className="text-slate-400 text-sm">
            Try: "Should I choose 15 years instead of 20?" or "What if I prepay ₹1 lakh in month 6?"
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`p-3 rounded-lg text-sm whitespace-pre-wrap ${
            m.role === 'user' ? 'bg-brand-50 text-slate-800 ml-12' : 'bg-slate-100 text-slate-800 mr-12'
          }`}>{m.text}</div>
        ))}
        {loading && <p className="text-slate-400 text-sm animate-pulse">Claude is thinking…</p>}
      </div>
      <form onSubmit={ask} className="flex gap-2">
        <input className="input" placeholder="Ask about your loan…" value={question}
          onChange={(e) => setQuestion(e.target.value)} />
        <button className="btn-primary" disabled={loading}>Ask</button>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, step = '1' }) {
  return (
    <div>
      <label className="text-xs text-slate-500">{label}</label>
      <input type="number" step={step} value={value} onChange={(e) => onChange(e.target.value)} className="input" />
    </div>
  );
}
