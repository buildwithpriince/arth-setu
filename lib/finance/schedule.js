// A rate of 650 means 6.5% a year. Dividing by 40000 gives the rate for one quarter:
// 100 for the two decimals, 100 for per cent, and 4 quarters in a year.
export const RATE_DIVISOR = 40000;

function quarterlyInterest(balance, rate) {
  return Math.round((balance * rate) / RATE_DIVISOR);
}

function quarterlyPayment(balance, rate, quarters) {
  // With no interest, the formula below would divide 0 by 0.
  if (rate === 0) return Math.round(balance / quarters);

  const r = rate / RATE_DIVISOR;
  return Math.round((balance * r) / (1 - (1 + r) ** -quarters));
}

function interestOnlyRow(quarter, opening, rate, mode) {
  const interest = quarterlyInterest(opening, rate);
  const payment = mode === 'capitalise' ? 0 : interest;
  const closing = opening + interest - payment;
  return { quarter, phase: 'interest_only', opening, interest, principal: 0, payment, closing };
}

function repaymentRow(quarter, opening, rate, instalment, isLast) {
  const interest = quarterlyInterest(opening, rate);
  // Every payment is rounded, so the last one clears the few rupees left over.
  const payment = isLast ? opening + interest : instalment;
  const principal = payment - interest;
  const closing = opening - principal;
  return { quarter, phase: 'repayment', opening, interest, principal, payment, closing };
}

// rate is a whole number: pass 1200 for 12%, not 12.
// mode is 'pay' (the user pays the interest) or 'capitalise' (it joins the balance).
export function buildSchedule({ loan, rate, total_quarters, interest_only_quarters, mode }) {
  const schedule = [];
  let balance = loan;

  for (let quarter = 1; quarter <= interest_only_quarters; quarter++) {
    const row = interestOnlyRow(quarter, balance, rate, mode);
    schedule.push(row);
    balance = row.closing;
  }

  // Worked out here because 'capitalise' has made the balance larger by now.
  const instalment = quarterlyPayment(balance, rate, total_quarters - interest_only_quarters);

  for (let quarter = interest_only_quarters + 1; quarter <= total_quarters; quarter++) {
    const row = repaymentRow(quarter, balance, rate, instalment, quarter === total_quarters);
    schedule.push(row);
    balance = row.closing;
  }

  const totalRepayment = schedule.reduce((sum, row) => sum + row.payment, 0);
  return { quarterly_instalment: instalment, total_repayment: totalRepayment, schedule };
}
