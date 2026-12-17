import { givenOption, mudraOption, pmegpOption } from './compare.js';
import { DEFAULT_BANK_RATE_PERCENT, HUNDREDTHS_PER_PERCENT, RULES_CHECKED_ON } from './rules.js';

export function compareSchemes(input) {
  const rate = Math.round((input.bank_rate_percent ?? DEFAULT_BANK_RATE_PERCENT) * HUNDREDTHS_PER_PERCENT);
  return {
    rules_checked_on: RULES_CHECKED_ON,
    options: [givenOption(input), mudraOption(input, rate), pmegpOption(input, rate)],
  };
}
