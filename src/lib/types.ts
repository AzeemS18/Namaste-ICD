import { z } from 'zod';

export const MappingHistoryEntrySchema = z.object({
  id: z.string(),
  patientId: z.string(),
  diagnosis: z.string(),
  system: z.enum(["Ayurveda", "Unani", "Siddha", "Homeopathy"]),
  mappedCode: z.string(),
  standard: z.string(),
  timestamp: z.date(),
  detailedDescription: z.string(),
  prescription: z.string(),
  // Add optional fields for dual coding display
  tm2Code: z.string().optional(),
  tm2Name: z.string().optional(),
  mmsCode: z.string().optional(),
  mmsName: z.string().optional(),
});

export type MappingHistoryEntry = z.infer<typeof MappingHistoryEntrySchema>;

export type SystemOption = "Ayurveda" | "Unani" | "Siddha" | "Homeopathy";

export const SuggestIcdCodesInputSchema = z.object({
  diagnosis: z.string().describe('The diagnosis to find ICD-11/TM2 codes for.'),
  system: z.string().describe('The traditional medicine system (Ayurveda, Unani, Siddha, Homeopathy).'),
});
export type SuggestIcdCodesInput = z.infer<typeof SuggestIcdCodesInputSchema>;

export const SuggestIcdCodesOutputSchema = z.object({
  suggestedCodes: z.array(
    z.object({
      code: z.string().describe('The suggested ICD-11/TM2 code.'),
      description: z.string().describe('The description of the code.'),
      standard: z.string().describe('The standard the code belongs to (e.g., "ICD-11 TM2" or "ICD-11 MMS").'),
      confidence: z.number().describe('A confidence score (0-1) for the suggestion.'),
      detailedDescription: z.string().describe('A detailed description of the disease/condition, formatted as a bulleted list.'),
      prescription: z.string().describe('A suggested prescription including lifestyle, diet, and herbal recommendations based on the traditional medicine system, formatted as a multi-line text with numbered sections.'),
    })
  ).describe('An array of suggested ICD-11 codes, ideally containing both a TM2 and an MMS code.'),
});
export type SuggestIcdCodesOutput = z.infer<typeof SuggestIcdCodesOutputSchema>;


export type SuggestionResult = z.infer<typeof SuggestIcdCodesOutputSchema> & {
  originalQuery: {
    patientId: string;
    diagnosis: string;
    system: SystemOption;
  };
};

export const SuggestDiagnosesInputSchema = z.object({
  partialDiagnosis: z.string(),
  system: z.enum(['Ayurveda', 'Unani', 'Siddha', 'Homeopathy']),
});
export type SuggestDiagnosesInput = z.infer<typeof SuggestDiagnosesInputSchema>;

export const SuggestDiagnosesOutputSchema = z.object({
  suggestions: z.array(z.string()),
});
export type SuggestDiagnosesOutput = z.infer<
  typeof SuggestDiagnosesOutputSchema
>;
