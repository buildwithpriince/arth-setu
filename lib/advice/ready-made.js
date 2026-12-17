const EN_ADVICE = {
  dairy: {
    summary:
      'With {{own_money}}, you can start a dairy unit in {{village_name}} with a loan of {{loan_amount}}. You need daily sales of {{daily_sales_needed}} to repay on time.',
    good_points: [
      'Milk is a daily need in {{village_name}} and nearby villages.',
      'Your own money of {{own_money}} unlocks {{loan_amount}} under {{scheme_name}}.',
    ],
    weak_points: [
      'Milk spoils fast if you do not have cold storage.',
      'Feed and fodder costs can rise in dry summer months.',
    ],
    chances: [
      'Sell fresh milk directly to homes and tea stalls in {{block_name}}.',
      'Make paneer or curd from extra milk for higher daily savings.',
    ],
    risks: [
      'Animal sickness can stop milk supply suddenly.',
      'Selling to only one buyer can delay your cash.',
    ],
    next_steps: [
      'Check green fodder prices with two local farmers.',
      'Talk to five nearby families about daily milk delivery.',
    ],
  },
  retail: {
    summary:
      'With {{own_money}}, you can open a local shop in {{village_name}} with a loan of {{loan_amount}}. You need daily sales of {{daily_sales_needed}} to cover costs and repay.',
    good_points: [
      'Daily groceries sell all year round in {{village_name}}.',
      'Your own money of {{own_money}} helps you get {{loan_amount}} under {{scheme_name}}.',
    ],
    weak_points: [
      'Giving goods on credit to neighbours can block your cash.',
      'Small shops earn less per item than big town stores.',
    ],
    chances: [
      'Keep fast-moving items like oil, soap, and tea packets.',
      'Open early and stay open late for farm workers.',
    ],
    risks: [
      'Too many similar shops nearby can split your customers.',
      'Wholesale price jumps can reduce your daily savings.',
    ],
    next_steps: [
      'Visit two wholesale markets in {{block_name}} to compare rates.',
      'Keep a strict rule for cash-only sales at the start.',
    ],
  },
  textiles: {
    summary:
      'With {{own_money}}, you can start a tailoring or cloth unit in {{village_name}} with a loan of {{loan_amount}}. You need daily sales of {{daily_sales_needed}} to repay safely.',
    good_points: [
      'Festival and wedding seasons bring steady stitching work.',
      'Your own money of {{own_money}} unlocks {{loan_amount}} under {{scheme_name}}.',
    ],
    weak_points: [
      'Orders drop during monsoon and off-season months.',
      'Power cuts can slow down electric sewing machines.',
    ],
    chances: [
      'Stitch school uniforms and daily wear for {{village_name}}.',
      'Offer quick alterations to bring repeat customers.',
    ],
    risks: [
      'Cloth and thread prices change often.',
      'Late customer payments can delay your payment every three months.',
    ],
    next_steps: [
      'Ask local schools about uniform stitching orders.',
      'Save part of your festival earnings for slow months.',
    ],
  },
};

/**
 * Returns deterministic ready-made advice when AI is unavailable.
 * Falls back to English if the requested language is not yet added.
 */
export function getReadyMadeAdvice(business = 'dairy', language = 'en') {
  const key = business in EN_ADVICE ? business : 'dairy';
  if (language === 'en') {
    return EN_ADVICE[key];
  }
  return EN_ADVICE[key];
}
