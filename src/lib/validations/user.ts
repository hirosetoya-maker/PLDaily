import { z } from "zod"

export const hourlyWageSchema = z.object({
  hourlyWage: z.number().int().positive().max(999999).nullable(),
})

export type HourlyWageInput = z.infer<typeof hourlyWageSchema>
