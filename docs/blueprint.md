# **App Name**: MediLexicon

## Core Features:

- Diagnosis Mapping: Accepts diagnosis input, maps it to a standardized ICD-11/TM2 code, and returns the code with its description.
- System Selection: Allows users to specify the traditional medicine system (Ayurveda, Unani, Siddha, Homeopathy) for accurate diagnosis mapping.
- ICD-11 API Integration: Integrates with the WHO ICD-11 API to fetch TM2/ICD codes and descriptions, ensuring up-to-date standardization.
- Mapping Database: Uses a reference database to store NAMASTE-ICD mappings, facilitating efficient lookups and standardization.
- Dynamic Mapping Suggestion Tool: Uses an LLM tool to evaluate multiple potential ICD-11/TM2 codes and present the best match(es) based on the context of the provided diagnosis. This feature considers subtle nuances to select the most accurate code, increasing the precision of the diagnostic mapping.
- Output Display: Presents the mapped ICD-11/TM2 code, description, and related information in a clear, user-friendly format.
- EMR Connector Simulation: Provides simulated endpoints for integration with EMR systems, demonstrating how the API can be used to store and retrieve standardized diagnoses.

## Style Guidelines:

- Primary color: Soft blue (#64B5F6) to evoke a sense of trust and reliability, crucial in healthcare applications.
- Background color: Very light blue (#E3F2FD), nearly white, to maintain a clean and professional appearance.
- Accent color: Muted green (#81C784) to add a touch of natural healing and balance the cool tones.
- Body and headline font: 'PT Sans' (sans-serif) for a modern yet approachable and readable style.
- Clean and minimal layout with clear sections for input form, results display, and logs.
- Use simple, easily recognizable icons for system selection (Ayurveda, Unani, etc.) to aid user interaction.
- Subtle transitions and animations to provide feedback during the mapping process, enhancing the user experience without being distracting.