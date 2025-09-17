'use server';
/**
 * @fileOverview AI tool to suggest diagnoses based on partial input.
 *
 * - suggestDiagnoses - A function that returns a list of diagnosis suggestions.
 * - SuggestDiagnosesInput - The input type for the suggestDiagnoses function.
 * - SuggestDiagnosesOutput - The return type for the suggestDiagnoses function.
 */

import { ai } from '@/ai/genkit';
import {
  SuggestDiagnosesInput,
  SuggestDiagnosesInputSchema,
  SuggestDiagnosesOutput,
  SuggestDiagnosesOutputSchema,
} from '@/lib/types';

export async function suggestDiagnoses(
  input: SuggestDiagnosesInput
): Promise<SuggestDiagnosesOutput> {
  return await suggestDiagnosesFlow(input);
}

const suggestDiagnosesPrompt = ai.definePrompt({
  name: 'suggestDiagnosesPrompt',
  input: { schema: SuggestDiagnosesInputSchema },
  output: { schema: SuggestDiagnosesOutputSchema },
  config: {
    temperature: 0.2,
  },
  prompt: `You are an autocomplete assistant for traditional Indian medicine (Ayurveda, Unani, Siddha) and modern medicine (ICD). Your task is to suggest relevant diagnoses based on a partial input.

System: {{{system}}}
Partial Diagnosis: {{{partialDiagnosis}}}

Based on the partial diagnosis, provide a list of 5 relevant and common diagnoses from the selected system. Return only the list of suggestions. Do not add any extra formatting or explanation. If the input is empty, return common diagnoses from that system.
`,
});

const suggestDiagnosesFlow = ai.defineFlow(
  {
    name: 'suggestDiagnosesFlow',
    inputSchema: SuggestDiagnosesInputSchema,
    outputSchema: SuggestDiagnosesOutputSchema,
  },
  async (input) => {
    if (!input.partialDiagnosis) {
      return { suggestions: [] };
    }
    const { output } = await suggestDiagnosesPrompt(input);
    return output!;
  }
);
