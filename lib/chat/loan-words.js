const SMALL = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen',
  'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const GROUPS = [
  [100000, 'lakh'],
  [1000, 'thousand'],
  [100, 'hundred'],
];

function underHundred(amount) {
  if (amount < SMALL.length) return SMALL[amount];
  const tens = TENS[Math.floor(amount / 10)];
  return amount % 10 ? `${tens}-${SMALL[amount % 10]}` : tens;
}

export function loanWords(amount) {
  let remaining = amount;
  const groups = GROUPS.flatMap(([unit, name]) => {
    const count = Math.floor(remaining / unit);
    remaining %= unit;
    return count ? [`${underHundred(count)} ${name}`] : [];
  });
  if (remaining || !groups.length) groups.push(underHundred(remaining));
  return `${groups.join(' ')} rupees`;
}

export function asksForLoanWords({ language, messages }) {
  return language === 'en' && /\bloan\b.*\bin words\b/i.test(messages.at(-1).text);
}
