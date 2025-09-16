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
      standard: z.string().describe('The standard the code belongs to (e.g., "ICD-11 TM2" or "ICD-11 MMS").'),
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
  prompt: `You are an expert medical coding assistant specializing in mapping traditional medicine diagnoses to the ICD-11 standard. Your task is to find the most accurate codes for a given diagnosis.

You will be given a diagnosis and the traditional medicine system it belongs to (e.g., Ayurveda).

**Your coding priorities are absolute:**

1.  **PRIORITY 1: Find an ICD-11 Traditional Medicine Module 2 (TM2) Code.**
    *   These are pattern-based codes, often starting with 'LA' (e.g., LAxx.x for Ayurveda).
    *   This is your primary goal. Find the best matching TM2 code.
    *   If you provide a TM2 code, you MUST set the 'standard' output field to "ICD-11 TM2".

2.  **PRIORITY 2: Find a Biomedical ICD-11 MMS Code.**
    *   **Only if no suitable TM2 code exists**, find the most relevant code from the main ICD-11 for Mortality and Morbidity Statistics (MMS) that represents the clinical correlation.
    *   If you provide a biomedical code, you MUST set the 'standard' output field to "ICD-11 MMS".

For the best-matching code (whether TM2 or MMS), provide a brief, relevant description and prescription based on the specified traditional system.

Diagnosis: {{{diagnosis}}}
System: {{{system}}}

Return a list of suggestions. The accuracy of the code and its standard is the most important part of your task.`,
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
