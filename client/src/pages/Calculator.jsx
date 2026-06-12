import { useEffect, useMemo, useState } from 'react';
import { Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, CategoryScale, LinearScale,
  PointElement, LineElement, Tooltip, Legend
} from 'chart.js';
import api from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';
import { inr } from '../components/format';

ChartJS.register(ArcElement, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

// Client-side mirror of the server formula for instant slider feedback.
function emiOf(p, rate, n) {
  const r = rate / 12 / 100;
  if (r === 0) return p / n;
  return (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

export default function Calculator() {
  const { user } = useAuth();
  const [principal, setPrincipal] = useState(5000000);
  const [rate, setRate] = useState(8.5);
  const [tenure, setTenure] = useState(240);
  const [schedule, setSchedule] = useState([]);
  const [saved, setSaved] = useState(false);

  const emi = useMemo(() => emiOf(principal, rate, tenure), [principal, rate, tenure]);
  const totalPayment = emi * tenure;
  const totalInterest = totalPayment - principal;

  useEffect(() => {
    setSaved(false);
    const t = setTimeout(async () => {
      const { data } = await api.post('/loan/calculate', {
        principal, annualRate: rate, tenureMonths: tenure
      });
      setSchedule(data.schedule);
    }, 300);
    return () => clearTimeout(t);
  }, [principal, rate, tenure]);

  const save = async () => {
    await api.post('/loan/save', { principal, annualRate: rate, tenureMonths: tenure });
    setSaved(true);
  };

  const yearly = schedule.filter((row) => row.month % 12 === 0 || row.month === schedule.length);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">EMI Calculator</h1>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card space-y-6">
          <Slider label="Loan Amount" value={principal} min={100000} max={20000000} step={100000}
            display={inr(principal)} onChange={setPrincipal} />
          <Slider label="Interest Rate (% p.a.)" value={rate} min={1} max={20} step={0.05}
            display={`${rate}%`} onChange={setRate} />
          <Slider label="Tenure (months)" value={tenure} min={12} max={360} step={6}
            display={`${tenure} mo (${(tenure / 12).toFixed(1)} yrs)`} onChange={setTenure} />
          <div className="grid grid-cols-3 gap-4 text-center pt-4 border-t border-slate-100">
            <Stat label="Monthly EMI" value={inr(emi)} highlight />
            <Stat label="Total Interest" value={inr(totalInterest)} />
            <Stat label="Total Payment" value={inr(totalPayment)} />
          </div>
          {user && (
            <button onClick={save} className="btn-primary w-full" disabled={saved}>
              {saved ? 'Saved ✓' : 'Save to History'}
            </button>
          )}
        </div>
        <div className="card flex flex-col items-center justify-center">
          <h3 className="font-semibold mb-4">Principal vs Interest</h3>
          <div className="w-64">
            <Pie data={{
              labels: ['Principal', 'Interest'],
              datasets: [{ data: [principal, totalInterest], backgroundColor: ['#2563eb', '#f59e0b'] }]
            }} />
          </div>
        </div>
      </div>

      {schedule.length > 0 && (
        <>
          <div className="card">
            <h3 className="font-semibold mb-4">Outstanding Balance Over Time</h3>
            <Line data={{
              labels: schedule.map((s) => s.month),
              datasets: [{
                label: 'Balance', data: schedule.map((s) => s.balance),
                borderColor: '#2563eb', pointRadius: 0, tension: 0.2
              }]
            }} options={{ plugins: { legend: { display: false } } }} />
          </div>
          <div className="card overflow-x-auto">
            <h3 className="font-semibold mb-4">Amortization Schedule (yearly snapshots)</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="py-2">Month</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Balance</th>
                </tr>
              </thead>
              <tbody>
                {yearly.map((row) => (
                  <tr key={row.month} className="border-b border-slate-100">
                    <td className="py-2">{row.month}</td>
                    <td>{inr(row.emi)}</td>
                    <td>{inr(row.principal)}</td>
                    <td>{inr(row.interest)}</td>
                    <td>{inr(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function Slider({ label, value, min, max, step, display, onChange }) {
  return (
    <div>
      <div className="flex justify-between mb-1">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        <span className="text-sm font-semibold text-brand-600">{display}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(+e.target.value)} className="w-full accent-brand-600" />
    </div>
  );
}

function Stat({ label, value, highlight }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`font-bold ${highlight ? 'text-brand-600 text-lg' : 'text-slate-900'}`}>{value}</div>
    </div>
  );
}
