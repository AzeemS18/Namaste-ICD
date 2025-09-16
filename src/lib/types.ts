import type { SuggestIcdCodesOutput } from "@/ai/flows/suggest-icd-codes";

export type MappingHistoryEntry = {
  id: string;
  patientId: string;
  diagnosis: string;
  system: SystemOption;
  mappedCode: string;
  timestamp: Date;
};

export type SystemOption = "Ayurveda" | "Unani" | "Siddha" | "Homeopathy";

export type SuggestionResult = SuggestIcdCodesOutput & {
  originalQuery: {
    patientId: string;
    diagnosis: string;
    system: SystemOption;
  };
};
