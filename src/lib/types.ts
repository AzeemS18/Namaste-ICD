import type { SuggestIcdCodesOutput } from "@/ai/flows/suggest-icd-codes";
import { z } from 'zod';

export const MappingHistoryEntrySchema = z.object({
  id: z.string(),
  patientId: z.string(),
  diagnosis: z.string(),
  system: z.enum(["Ayurveda", "Unani", "Siddha", "Homeopathy"]),
  mappedCode: z.string(),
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

export const SuggestDiagnosesInputSchema = z.object({
  query: z.string().describe('The partial diagnosis query.'),
  system: z.string().describe('The traditional medicine system (Ayurveda, Unani, Siddha, Homeopathy).'),
});
export type SuggestDiagnosesInput = z.infer<typeof SuggestDiagnosesInputSchema>;

export const SuggestDiagnosesOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('A list of up to 5 diagnosis suggestions.'),
});
export type SuggestDiagnosesOutput = z.infer<typeof SuggestDiagnosesOutputSchema>;
