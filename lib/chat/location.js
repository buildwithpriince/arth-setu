import { z } from 'zod';

const count = z.object({ value: z.number().int().nonnegative().nullable() });

export const chatLocation = z.object({
  village: z.object({
    village_code: z.string(),
    name: z.string(),
    block: z.string(),
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
  }),
  radius_km: z.literal([5, 10]),
  people: count,
  shops_on_map: count,
  shops_user_count: count,
}).nullable();
