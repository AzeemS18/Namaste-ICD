'use server';
/**
 * @fileOverview AI flow to suggest diagnoses based on a partial query and a medical system.
 *
 * - suggestDiagnoses - A function that returns a list of diagnosis suggestions.
 * - SuggestDiagnosesInput - The input type for the suggestDiagnoses function.
 * - SuggestDiagnosesOutput - The return type for the suggestDiagnoses function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const SuggestDiagnosesInputSchema = z.object({
  query: z.string().describe('The partial diagnosis query.'),
  system: z.string().describe('The traditional medicine system (Ayurveda, Unani, Siddha, Homeopathy).'),
});
export type SuggestDiagnosesInput = z.infer<typeof SuggestDiagnosesInputSchema>;

export const SuggestDiagnosesOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('A list of up to 5 diagnosis suggestions.'),
});
export type SuggestDiagnosesOutput = z.infer<typeof SuggestDiagnosesOutputSchema>;


export async function suggestDiagnoses(input: SuggestDiagnosesInput): Promise<SuggestDiagnosesOutput> {
    if (!input.query) {
        return { suggestions: [] };
    }
    return suggestDiagnosesFlow(input);
}


const suggestDiagnosesPrompt = ai.definePrompt({
    name: 'suggestDiagnosesPrompt',
    input: { schema: SuggestDiagnosesInputSchema },
    output: { schema: SuggestDiagnosesOutputSchema },
    config: {
        temperature: 0.2,
    },
    prompt: `You are a helpful assistant for medical professionals in India.
You specialize in traditional medicine systems.
You will be given a partial diagnosis and a medical system.
Provide a list of up to 5 relevant diagnosis suggestions based on the query.
Only return suggestions for the specified system.

System: {{{system}}}
Partial Diagnosis: {{{query}}}

Return a list of suggestions.`,
});


const suggestDiagnosesFlow = ai.defineFlow(
  {
    name: 'suggestDiagnosesFlow',
    inputSchema: SuggestDiagnosesInputSchema,
    outputSchema: SuggestDiagnosesOutputSchema,
  },
  async (input) => {
    const { output } = await suggestDiagnosesPrompt(input);
    return output!;
  }
);
