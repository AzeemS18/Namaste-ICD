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
      detailedDescription: z.string().describe('A detailed description of the disease/condition.'),
      prescription: z.string().describe('A suggested prescription including lifestyle, diet, and herbal recommendations based on the traditional medicine system.'),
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
  config: {
    temperature: 0.1,
  },
  prompt: `You are a FHIR-compliant terminology micro-service designed for India's Ayush sector.
Your primary function is to map traditional medicine diagnoses to the appropriate global standard codes.

You will be given a diagnosis and the traditional medicine system it belongs to (Ayurveda, Siddha, Unani, Homeopathy).
Your task is to return the most relevant ICD-11 codes, prioritizing the Traditional Medicine Module 2 (TM2).
Also, consider NAMASTE codes and relevant ICD-11 biomedicine codes to support dual-coding.

When mapping, adhere to the coding rules of the ICD-11 framework.

Diagnosis: {{{diagnosis}}}
System: {{{system}}}

Based on this, evaluate potential NAMASTE, ICD-11 TM2, and ICD-11 Biomedicine codes.
For the best-matching suggestion, you must provide:
1. The most likely code, its description, and a confidence score.
2. A detailed description of the condition from the perspective of the specified traditional medicine system.
3. A suggested prescription that includes lifestyle advice, dietary recommendations, and potential herbal treatments relevant to the diagnosis and system.

Return a list of suggestions, ensuring the top one contains all the required details.`,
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
