import { useEffect, useState } from 'react';
import api from '../api/client';
import { inr } from '../components/format';

export default function History() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/loan/history').then(({ data }) => setRows(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Loading…</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My Calculations</h1>
      {rows.length === 0 ? (
        <p className="text-slate-500">No saved calculations yet — save one from the Calculator page.</p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b">
                <th className="py-2">Date</th><th>Principal</th><th>Rate</th><th>Tenure</th><th>EMI</th><th>Total Interest</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="py-2">{new Date(r.created_at).toLocaleDateString('en-IN')}</td>
                  <td>{inr(r.principal)}</td>
                  <td>{r.annual_rate}%</td>
                  <td>{r.tenure_months} mo</td>
                  <td className="font-medium">{inr(r.emi)}</td>
                  <td>{inr(r.total_interest)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
