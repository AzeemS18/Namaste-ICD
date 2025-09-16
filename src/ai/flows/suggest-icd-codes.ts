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
import { SuggestIcdCodesInputSchema, SuggestIcdCodesOutputSchema } from '@/lib/types';
export type { SuggestIcdCodesInput, SuggestIcdCodesOutput } from '@/lib/types';


export async function suggestIcdCodes(input: z.infer<typeof SuggestIcdCodesInputSchema>): Promise<z.infer<typeof SuggestIcdCodesOutputSchema>> {
  return suggestIcdCodesFlow(input);
}

const suggestIcdCodesPrompt = ai.definePrompt({
  name: 'suggestIcdCodesPrompt',
  input: {schema: SuggestIcdCodesInputSchema},
  output: {schema: SuggestIcdCodesOutputSchema},
  config: {
    temperature: 0.1,
  },
  prompt: `You are an expert medical coding assistant. Your only task is to map a traditional medicine diagnosis to the most accurate ICD-11 code.

You will be given a diagnosis and the traditional medicine system.

Diagnosis: {{{diagnosis}}}
System: {{{system}}}

**Your coding priorities are absolute and must be followed without exception:**

1.  **PRIORITY 1: Find an ICD-11 Traditional Medicine Module 2 (TM2) Code.**
    *   This is your primary goal. Find the best matching TM2 pattern-based code.
    *   If you find a TM2 code, you MUST set the 'standard' output field to "ICD-11 TM2".

2.  **PRIORITY 2: Find a Biomedical ICD-11 MMS Code.**
    *   **ONLY if no suitable TM2 code exists**, find the most relevant code from the main ICD-11 for Mortality and Morbidity Statistics (MMS).
    *   If you provide a biomedical code, you MUST set the 'standard' output field to "ICD-11 MMS".

**DO NOT invent codes. DO NOT provide a biomedical code if a relevant TM2 code exists.**

After determining the most accurate code, provide the other requested fields.

**Field Instructions:**
*   **description:** This MUST be the official ICD-11 title for the code. Do not use a descriptive phrase. For example, for '1A77.1', the description must be 'Rheumatoid arthritis with rheumatoid factor'.

*   **detailedDescription:** Provide this as a bulleted list explaining the condition.

*   **prescription:** Provide this as a structured, multi-line text with clear headings and bullet points. Follow this EXACT format:

    **1. Lifestyle Guidelines:**
    *   General habits (rest, sleep, exercise, yoga, meditation, stress management).
    *   Avoidances (e.g., overexertion, smoking, alcohol, irregular food habits).

    **2. Dietary Recommendations:**
    *   Foods to include (light, easily digestible, system-specific foods).
    *   Foods to avoid (heavy, oily, spicy, cold, raw, or dosha-aggravating foods).

    **3. Herbal / Pharmacological Remedies:**
    *   Key herbs or formulations specific to the system (e.g., Kutki in Ayurveda, Isabgol in Unani, Neeradi Mooligai in Siddha).
    *   Indicate purpose (e.g., hepatoprotective, diuretic, anti-inflammatory).

    **4. Therapeutic / Regimental Therapies (if applicable):**
    *   Ayurveda: Panchakarma (Virechana, Swedana).
    *   Siddha: Varmam, Thokkanam.
    *   Unani: Ilaj-bit-Tadbeer (Hijama, Hammam, Riyazat).

    **5. Practitioner Note:**
    *   "Consult a qualified practitioner for dosage and personalized treatment."

The accuracy of the code and its official title is the most important part of your task.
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
