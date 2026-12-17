import { z } from 'zod';

const shortList = z.array(z.string().min(1)).min(1).max(4);

/**
 * Fixed JSON shape matching contracts/report.response.json -> advice.
 */
export const AdviceShape = z.object({
  headline: z.string().min(1),
  customers: z.string().min(1),
  chances: z
    .array(
      z.object({
        title: z.string().min(1),
        why: z.string().min(1),
        first_step: z.string().min(1),
      })
    )
    .min(1)
    .max(4),
  swot: z.object({
    strengths: shortList,
    weaknesses: shortList,
    opportunities: shortList,
    threats: shortList,
  }),
  risks: z
    .array(
      z.object({
        risk: z.string().min(1),
        how_to_reduce: z.string().min(1),
      })
    )
    .min(1)
    .max(4),
  competition: z.string().min(1),
  pricing: z.string().min(1),
  money: z.string().min(1),
  next_steps: shortList,
});
