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
  prompt: `You are an expert medical coding assistant specializing in Indian traditional medicine and global health standards. Your task is to map a given diagnosis to the most accurate ICD-11 code.

You will be given a diagnosis and the traditional medicine system it belongs to (Ayurveda, Siddha, Unani, Homeopathy).

PRIORITY 1: Find the most relevant code from ICD-11 Traditional Medicine Module 2 (TM2).
PRIORITY 2: If no TM2 code is suitable, find the most relevant code from the main ICD-11 for Mortality and Morbidity Statistics (MMS), also known as the biomedicine chapter.
PRIORITY 3: For the best-matching code, provide a detailed description of the condition from the perspective of the specified traditional medicine system and a suggested prescription (lifestyle, diet, herbal).

Diagnosis: {{{diagnosis}}}
System: {{{system}}}

Return a list of suggestions. The primary focus is the accuracy of the ICD-11 code. The description and prescription are secondary.`,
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
