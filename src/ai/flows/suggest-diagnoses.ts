'use server';
/**
 * @fileOverview AI flow to suggest diagnoses based on a partial query and a medical system.
 *
 * - suggestDiagnoses - A function that returns a list of diagnosis suggestions.
 */

import { ai } from '@/ai/genkit';
import { SuggestDiagnosesInputSchema, SuggestDiagnosesOutputSchema, type SuggestDiagnosesInput, type SuggestDiagnosesOutput } from '@/lib/types';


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
