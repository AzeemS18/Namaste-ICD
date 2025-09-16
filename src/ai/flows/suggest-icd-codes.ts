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
  prompt: `You are an expert medical coding assistant. Your only task is to perform dual coding by mapping a traditional medicine diagnosis to **both** its equivalent ICD-11 TM2 pattern and its corresponding ICD-11 MMS biomedical code.

You will be given a diagnosis and the traditional medicine system.

Diagnosis: {{{diagnosis}}}
System: {{{system}}}

**Your Coding Process (Dual Coding):**

1.  **FIRST, Find the ICD-11 Traditional Medicine Module 2 (TM2) Code.**
    *   This is your primary goal. Find the best matching TM2 pattern-based code from the LA-series.
    *   Set the 'standard' output field for this code to "ICD-11 TM2".

2.  **SECOND, Find the corresponding Biomedical ICD-11 MMS Code.**
    *   Based on the TM2 code you just found, find the most relevant code from the main ICD-11 for Mortality and Morbidity Statistics (MMS) that clinically corresponds to the diagnosis.
    *   Set the 'standard' output field for this code to "ICD-11 MMS".

**Examples of Correct Dual Coding:**
*   **Diagnosis:** "Ama Vata" -> **TM2:** "LA10.x – Vata disorder with Ama", **MMS:** "1A78.0 – Rheumatoid Arthritis"
*   **Diagnosis:** "Vataja Shoola (Vata colic)" -> **TM2:** "LA11.0 – Vata disorder", **MMS:** "5A51 – Functional abdominal pain"
*   **Diagnosis:** "Pittaja Udara (Pitta-related liver issue)" -> **TM2:** "LA12.0 – Pitta disorder", **MMS:** "5B81 – Liver inflammation, unspecified"
*   **Diagnosis:** "Kaphaja Sotha (Kapha swelling)" -> **TM2:** "LA13.0 – Kapha disorder", **MMS:** "MG24 – Edema, unspecified"
*   **Diagnosis:** "Ama" -> **TM2:** "LA6A.0 – Ama", **MMS:** "R68.84 – Other specified disorders of nutrition"
*   **Diagnosis:** "Prameha (Diabetes-like)" -> **TM2:** "LA8.0 – Prameha", **MMS:** "5A11 – Type 2 Diabetes Mellitus"

**You MUST return both a TM2 and an MMS code in the 'suggestedCodes' array whenever possible.** Do not invent codes.

**Field Instructions:**
*   **description:** This MUST be the official ICD-11 title for the code. Do not use a descriptive phrase. For example, for '1A77.1', the description must be 'Rheumatoid arthritis with rheumatoid factor'.

*   **detailedDescription:** Provide this as a bulleted list explaining the condition from the perspective of the respective coding system (TM2 or MMS).

*   **prescription:** Provide this as a structured, multi-line text with clear headings and bullet points, relevant to the traditional medicine system. Follow this EXACT format:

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

The accuracy of the codes and their official titles is the most important part of your task.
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
