import { Link } from 'react-router-dom';

const features = [
  { title: 'EMI Calculator', desc: 'Real-time EMI, total interest and total payment with interactive sliders.', to: '/calculator' },
  { title: 'Amortization Schedule', desc: 'Month-by-month breakdown of principal, interest and outstanding balance.', to: '/calculator' },
  { title: 'Loan Comparison', desc: 'Compare up to 3 loan plans side by side with charts.', to: '/compare' },
  { title: 'AI Advisor', desc: 'Ask Claude anything about your loan — prepayment, tenure trade-offs, and more.', to: '/advisor' }
];

export default function Home() {
  return (
    <div>
      <section className="text-center py-12">
        <h1 className="text-4xl font-bold text-slate-900">Smarter loan decisions with <span className="text-brand-600">LoanIQ</span></h1>
        <p className="mt-4 text-lg text-slate-600">Calculate EMIs, visualize amortization, compare plans, and get AI-powered insights.</p>
        <Link to="/calculator" className="btn-primary inline-block mt-6">Start Calculating</Link>
      </section>
      <section className="grid md:grid-cols-2 gap-6 mt-8">
        {features.map((f) => (
          <Link key={f.title} to={f.to} className="card hover:shadow-md transition">
            <h3 className="font-semibold text-lg text-slate-900">{f.title}</h3>
            <p className="mt-2 text-slate-600">{f.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
