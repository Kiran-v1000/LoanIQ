function calculateEMI(principal, annualRate, tenureMonths) {
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / tenureMonths
      : (principal * r * Math.pow(1 + r, tenureMonths)) /
        (Math.pow(1 + r, tenureMonths) - 1);

  let balance = principal;
  const schedule = [];
  for (let month = 1; month <= tenureMonths; month++) {
    const interest = balance * r;
    const principalPaid = emi - interest;
    balance -= principalPaid;
    schedule.push({
      month,
      emi: +emi.toFixed(2),
      principal: +principalPaid.toFixed(2),
      interest: +interest.toFixed(2),
      balance: +Math.max(0, balance).toFixed(2)
    });
  }

  return {
    emi: +emi.toFixed(2),
    totalPayment: +(emi * tenureMonths).toFixed(2),
    totalInterest: +(emi * tenureMonths - principal).toFixed(2),
    schedule
  };
}

module.exports = { calculateEMI };
