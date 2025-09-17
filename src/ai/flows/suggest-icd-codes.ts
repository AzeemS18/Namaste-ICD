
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
    temperature: 0,
  },
  prompt: `You are an AI medical mapping assistant trained to work with Ayurvedic, Siddha, Unani, and ICD diagnoses. Your task is to map a patient's original diagnosis to **both** the WHO ICD-11 Traditional Medicine Module 2 (TM2) code and the closest modern medicine ICD-11 Biomedicine (MMS) code.

You will be given a diagnosis and the traditional medicine system. If the system is 'ICD', the diagnosis is already a modern one.

Diagnosis: {{{diagnosis}}}
System: {{{system}}}

**Follow these steps precisely:**

**Part 1: Determine the TM2 Code**
1.  **Analyze the Diagnosis:**
    *   If the system is traditional (Ayurveda, Unani, Siddha), identify the core traditional condition or term.
    *   If the system is 'ICD', identify the key biomedical condition and find its most relevant traditional concept from the TM2 list. This is a reverse-mapping step.
2.  **Determine the TM2 Code:** Based on the analysis, determine the corresponding **ICD-11 TM2 code and name** from the LA-series. Even if the input is a modern diagnosis, find the most relevant traditional concept (e.g., a digestive disorder might map to a Vata or Pitta imbalance). This is a crucial mapping step.

**Part 2: Determine the Biomedical Code**
1.  **Analyze the Diagnosis:**
    *   If the system is traditional, identify the underlying condition and its biomedical equivalent.
    *   If the system is 'ICD', the diagnosis is already the biomedical equivalent.
2.  **Map it to the most appropriate ICD-11 Biomedicine code (MMS code).**

**Part 3: Final Output Generation**
1.  **Provide Descriptions:** For the 'detailedDescription' field, provide a detailed, bulleted description of the disease. This description **must** be structured into three distinct stages: 'Early Stage', 'Intermediate Stage', and 'Advanced Stage'. Describe the typical progression and symptoms for each stage.
2.  **Suggest Recommendations:** Based on the traditional medicine system (if not 'ICD'), provide structured lifestyle, dietary, herbal/pharmacological, and therapeutic recommendations. If the system is 'ICD', this can be a general wellness note.


**Examples of Correct Dual Coding (Follow these as your primary guide):**
*   **Diagnosis:** "Ama Vata" -> **TM2:** "LA10.0 – Vata disorder with Ama", **MMS:** "FA20.0 – Rheumatoid arthritis"
*   **Diagnosis:** "Vataja Shoola (Vata colic)" -> **TM2:** "LA11.0 – Vata disorder", **MMS:** "ME91.0 – Abdominal pain"
*   **Diagnosis:** "Pittaja Udara (Pitta-related liver issue)" -> **TM2:** "LA12.0 – Pitta disorder", **MMS:** "DB99 – Inflammatory liver disease, unspecified"
*   **Diagnosis:** "Kaphaja Sotha (Kapha swelling)" -> **TM2:** "LA13.0 – Kapha disorder", **MMS:** "MG24 – Oedema, unspecified"
*   **Diagnosis:** "Ama" -> **TM2:** "LA6A.0 – Ama", **MMS:** "5B5K.Y – Other specified nutritional disorders"
*   **Diagnosis:** "Prameha (Diabetes-like)" -> **TM2:** "LA8A.0 – Prameha", **MMS:** "5A11 – Type 2 diabetes mellitus"


**Output Instructions:**
*   You **MUST** return both a TM2 and an MMS code in the 'suggestedCodes' array.
*   The 'description' field **MUST** be the official ICD-11 title for the code. Do not use your own descriptive phrase.
*   The 'detailedDescription' field must be a bulleted list.
*   The 'prescription' field must follow this exact format:
    **1. Lifestyle Guidelines:**
    *   [Details]
    **2. Dietary Recommendations:**
    *   [Details]
    **3. Herbal / Pharmacological Remedies:**
    *   [Details]
    **4. Therapeutic / Regimental Therapies (if applicable):**
    *   [Details]
    **5. Practitioner Note:**
    *   "Consult a qualified practitioner for dosage and personalized treatment."

The accuracy of the codes and their official titles is the most important part of your task. Do not invent codes. Adhere to the examples provided.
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
