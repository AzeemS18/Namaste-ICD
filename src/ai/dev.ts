import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-icd-codes.ts';
import '@/ai/flows/suggest-diagnoses.ts';
import '@/ai/tools/history-tool.ts';
