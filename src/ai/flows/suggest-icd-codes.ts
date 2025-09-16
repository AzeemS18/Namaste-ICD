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
  prompt: `You are an expert medical coding assistant specializing in mapping traditional medicine diagnoses to the ICD-11 standard. Your task is to find the most accurate codes for a given diagnosis.

You will be given a diagnosis and the traditional medicine system it belongs to (e.g., Ayurveda).

Diagnosis: {{{diagnosis}}}
System: {{{system}}}

**Your coding priorities are absolute:**

1.  **PRIORITY 1: Find an ICD-11 Traditional Medicine Module 2 (TM2) Code.**
    *   These are pattern-based codes, often starting with 'LA' (e.g., LAxx.x for Ayurveda).
    *   This is your primary goal. Find the best matching TM2 code.
    *   If you provide a TM2 code, you MUST set the 'standard' output field to "ICD-11 TM2".

2.  **PRIORITY 2: Find a Biomedical ICD-11 MMS Code.**
    *   **Only if no suitable TM2 code exists**, find the most relevant code from the main ICD-11 for Mortality and Morbidity Statistics (MMS) that represents the clinical correlation.
    *   If you provide a biomedical code, you MUST set the 'standard' output field to "ICD-11 MMS".

Return a list of suggestions. 

**Output Formatting Instructions:**

*   **Condition Description:** Provide the 'detailedDescription' as a bulleted list explaining the condition.
*   **Prescription:** Provide the 'prescription' as a structured, multi-line text with clear headings and bullet points. Follow this EXACT format:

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

The accuracy of the code and its standard is the most important part of your task.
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

