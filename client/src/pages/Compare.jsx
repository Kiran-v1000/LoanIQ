import { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { inr } from '../components/format';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function emiOf(p, rate, n) {
  const r = rate / 12 / 100;
  if (r === 0) return p / n;
  return (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

const blank = { principal: 5000000, rate: 8.5, tenure: 240 };

export default function Compare() {
  const [plans, setPlans] = useState([{ ...blank }, { ...blank, rate: 9.25 }]);

  const update = (i, key, val) =>
    setPlans(plans.map((p, idx) => (idx === i ? { ...p, [key]: +val } : p)));

  const results = plans.map((p) => {
    const emi = emiOf(p.principal, p.rate, p.tenure);
    return { emi, totalInterest: emi * p.tenure - p.principal, totalPayment: emi * p.tenure };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Compare Loan Plans</h1>
        {plans.length < 3 && (
          <button className="btn-primary" onClick={() => setPlans([...plans, { ...blank }])}>+ Add Plan</button>
        )}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {plans.map((p, i) => (
          <div key={i} className="card space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Plan {String.fromCharCode(65 + i)}</h3>
              {plans.length > 2 && (
                <button className="text-sm text-red-500" onClick={() => setPlans(plans.filter((_, x) => x !== i))}>Remove</button>
              )}
            </div>
            <Field label="Principal (₹)" value={p.principal} onChange={(v) => update(i, 'principal', v)} />
            <Field label="Rate (% p.a.)" value={p.rate} step="0.05" onChange={(v) => update(i, 'rate', v)} />
            <Field label="Tenure (months)" value={p.tenure} onChange={(v) => update(i, 'tenure', v)} />
            <div className="pt-2 border-t border-slate-100 text-sm space-y-1">
              <Row k="EMI" v={inr(results[i].emi)} bold />
              <Row k="Total Interest" v={inr(results[i].totalInterest)} />
              <Row k="Total Payment" v={inr(results[i].totalPayment)} />
            </div>
          </div>
        ))}
      </div>
      <div className="card">
        <h3 className="font-semibold mb-4">Side-by-side Comparison</h3>
        <Bar data={{
          labels: plans.map((_, i) => `Plan ${String.fromCharCode(65 + i)}`),
          datasets: [
            { label: 'Monthly EMI', data: results.map((r) => r.emi), backgroundColor: '#2563eb' },
            { label: 'Total Interest', data: results.map((r) => r.totalInterest), backgroundColor: '#f59e0b' }
          ]
        }} />
      </div>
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

function Row({ k, v, bold }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{k}</span>
      <span className={bold ? 'font-bold text-brand-600' : ''}>{v}</span>
    </div>
  );
}
