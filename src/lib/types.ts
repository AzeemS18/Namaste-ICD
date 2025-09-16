import type { SuggestIcdCodesOutput } from "@/ai/flows/suggest-icd-codes";
import { z } from 'zod';

export const MappingHistoryEntrySchema = z.object({
  id: z.string(),
  patientId: z.string(),
  diagnosis: z.string(),
  system: z.enum(["Ayurveda", "Unani", "Siddha", "Homeopathy"]),
  mappedCode: z.string(),
  standard: z.string().optional(),
  timestamp: z.date(),
  detailedDescription: z.string().optional(),
  prescription: z.string().optional(),
});

export type MappingHistoryEntry = z.infer<typeof MappingHistoryEntrySchema>;

export type SystemOption = "Ayurveda" | "Unani" | "Siddha" | "Homeopathy";

export type SuggestionResult = SuggestIcdCodesOutput & {
  originalQuery: {
    patientId: string;
    diagnosis: string;
    system: SystemOption;
  };
};
