import { z } from 'zod';

const adviceList = z.array(z.string().min(1)).min(1).max(4);

/**
 * Fixed JSON shape for AI and ready-made business advice.
 * Every list must have 1 to 4 short, plain-language items.
 */
export const AdviceShape = z.object({
  summary: z.string().min(1),
  good_points: adviceList,
  weak_points: adviceList,
  chances: adviceList,
  risks: adviceList,
  next_steps: adviceList,
});
