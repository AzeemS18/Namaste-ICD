'use server';
/**
 * @fileOverview AI tool to evaluate and suggest the most accurate ICD-11/TM2 codes for a given diagnosis.
 *
 * - suggestIcdCodes - A function that handles the ICD-11/TM2 code suggestion process.
 * - SuggestIcdCodesInput - The input type for the suggestIcdCodes function.
 * - SuggestIcdCodesOutput - The return type for the suggestIcdCodes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestIcdCodesInputSchema = z.object({
  diagnosis: z.string().describe('The diagnosis to find ICD-11/TM2 codes for.'),
  system: z.string().describe('The traditional medicine system (Ayurveda, Unani, Siddha, Homeopathy).'),
});
export type SuggestIcdCodesInput = z.infer<typeof SuggestIcdCodesInputSchema>;

const SuggestIcdCodesOutputSchema = z.object({
  suggestedCodes: z.array(
    z.object({
      code: z.string().describe('The suggested ICD-11/TM2 code.'),
      description: z.string().describe('The description of the code.'),
      confidence: z.number().describe('A confidence score (0-1) for the suggestion.'),
    })
  ).describe('An array of suggested ICD-11/TM2 codes with descriptions and confidence scores.'),
});
export type SuggestIcdCodesOutput = z.infer<typeof SuggestIcdCodesOutputSchema>;

export async function suggestIcdCodes(input: SuggestIcdCodesInput): Promise<SuggestIcdCodesOutput> {
  return suggestIcdCodesFlow(input);
}

const suggestIcdCodesPrompt = ai.definePrompt({
  name: 'suggestIcdCodesPrompt',
  input: {schema: SuggestIcdCodesInputSchema},
  output: {schema: SuggestIcdCodesOutputSchema},
  prompt: `You are an expert in mapping traditional medicine diagnoses to ICD-11/TM2 codes.

  Given the following diagnosis and traditional medicine system, suggest the most accurate ICD-11/TM2 codes.
  Provide a confidence score (0-1) for each suggestion.

  Diagnosis: {{{diagnosis}}}
  System: {{{system}}}

  Format your response as a JSON array of objects, where each object has the following keys:
  - code (string): The suggested ICD-11/TM2 code.
  - description (string): The description of the code.
  - confidence (number): A confidence score (0-1) for the suggestion.
  `,
});

const suggestIcdCodesFlow = ai.defineFlow(
  {
    name: 'suggestIcdCodesFlow',
    inputSchema: SuggestIcdCodesInputSchema,
    outputSchema: SuggestIcdCodesOutputSchema,
  },
  async input => {
    const {output} = await suggestIcdCodesPrompt(input);
    return output!;
  }
);
