const KVIC_REPORTS = 'https://www.msmekipathshala.com/webkype/assets/pdf/PROJECT%20PROFILES/PMEGP/';

// Amounts copied from official sample reports. Only the shares are used, because the prices are old.
// running = stock and monthly costs. setup = animals, machines, tools and shed.
// 'other' is missing on purpose: we cannot know what that business buys.
export const BUDGET_EXAMPLES = {
  // NABARD, Samba dairy scheme 2018-2023: two cows.
  dairy: {
    kind: 'sample', name: 'NABARD', running: 30000, setup: 210000,
    link: 'https://www.nabard.org/auth/writereaddata/careernotices/06101828369.Samba.pdf',
  },
  // KVIC, "Children Garments".
  textiles: {
    kind: 'sample', name: 'KVIC', running: 310000, setup: 675000,
    link: `${KVIC_REPORTS}PROJECT%20PROFILE%20ON%20CHILDREN%20GARMENTS.pdf`,
  },
  // KVIC, "Power Atta Chakki". Customers bring their own grain, so KVIC keeps no running money.
  mill: {
    kind: 'sample', name: 'KVIC', running: 0, setup: 90000,
    link: `${KVIC_REPORTS}POWER%20ATTA%20CHAKKI.pdf`,
  },
  // KVIC, "Two Wheeler Repairing Shop".
  repair: {
    kind: 'sample', name: 'KVIC', running: 16000, setup: 135000,
    link: `${KVIC_REPORTS}TWO%20WHEELER%20REPAIRING%20SHOP.pdf`,
  },
  // We found no official sample for a shop. This is the most that PMEGP rule 8.3 allows for running money.
  retail: {
    kind: 'limit', name: 'PMEGP', running: 60, setup: 40,
    link: 'https://dkvib.delhi.gov.in/dkvib/pmegp-loan-scheme',
  },
};

// Gives null for a business with no official example.
export function exampleSplit(category, projectCost) {
  const example = BUDGET_EXAMPLES[category];
  if (!example) return null;
  const { kind, name, link, running, setup } = example;
  const runningMoney = Math.round((projectCost * running) / (running + setup));
  // Subtracting keeps the two parts equal to the whole project.
  return { kind, name, link, working_capital: runningMoney, equipment_and_setup: projectCost - runningMoney };
}
