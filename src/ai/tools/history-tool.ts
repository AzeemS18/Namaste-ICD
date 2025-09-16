'use server';
/**
 * @fileOverview Tools for reading from and writing to a patient history CSV file.
 *
 * - updateHistory - Appends a new record to the history CSV.
 * - getHistory - Reads all records from the history CSV.
 * - deleteHistoryEntry - Deletes a specific record from the history CSV.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { MappingHistoryEntrySchema } from '@/lib/types';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

const historyFilePath = path.join(process.cwd(), 'src', 'data', 'history.csv');
const historyDir = path.dirname(historyFilePath);

const HistoryCsvRecordSchema = MappingHistoryEntrySchema.omit({ timestamp: true }).extend({
  timestamp: z.string(),
});
type HistoryCsvRecord = z.infer<typeof HistoryCsvRecordSchema>;

const UpdateHistoryInputSchema = HistoryCsvRecordSchema.extend({
    timestamp: z.string().datetime(),
    detailedDescription: z.string(),
    prescription: z.string(),
});

// Ensure the data directory exists
async function ensureDirectoryExists() {
  try {
    await fs.access(historyDir);
  } catch {
    await fs.mkdir(historyDir, { recursive: true });
  }
}

const csvHeader = 'id,patientId,diagnosis,system,mappedCode,standard,timestamp,detailedDescription,prescription';

// Ensure the CSV file exists with headers
async function ensureFileExists() {
  await ensureDirectoryExists();
  try {
    await fs.access(historyFilePath);
  } catch {
    await fs.writeFile(historyFilePath, `${csvHeader}\n`, 'utf8');
  }
}

function toCsvRow(entry: z.infer<typeof UpdateHistoryInputSchema>): string {
    const values = [
        entry.id,
        entry.patientId,
        `"${entry.diagnosis.replace(/"/g, '""')}"`,
        entry.system,
        entry.mappedCode,
        entry.standard,
        entry.timestamp,
        `"${(entry.detailedDescription || '').replace(/"/g, '""')}"`,
        `"${(entry.prescription || '').replace(/"/g, '""')}"`,
    ];
    return values.join(',');
}

function parseCsv(csv: string): HistoryCsvRecord[] {
    const lines = csv.trim().split('\n');
    if (lines.length < 2) return []; // No data beyond header

    const header = lines[0].split(',').map(h => h.trim());
    
    return lines
        .slice(1)
        .map(line => {
             // Skip empty lines
            if (line.trim() === '') {
                return null;
            }
            const values = line.match(/(?:"[^"]*(?:""[^"]*)*"|[^,]*)/g) || [];
             if (values.length !== header.length) {
                console.warn("Skipping malformed CSV line:", line);
                return null;
            }
            const record: any = {};
            header.forEach((key, i) => {
                const value = values[i] || '';
                record[key] = value.replace(/^"|"$/g, '').replace(/""/g, '"');
            });
            return record;
        })
        .filter((r): r is object => r !== null && r.id && r.system)
        .map(r => HistoryCsvRecordSchema.parse(r))
}

async function rewriteHistoryCsv(entries: HistoryCsvRecord[]) {
    await ensureFileExists();
    const csvRows = entries.map(toCsvRow);
    const fileContent = `${csvHeader}\n${csvRows.join('\n')}\n`;
    await fs.writeFile(historyFilePath, fileContent, 'utf8');
    return { success: true };
}

export const updateHistory = ai.defineTool(
  {
    name: 'updateHistory',
    description: 'Appends a mapping entry to the history CSV file.',
    inputSchema: UpdateHistoryInputSchema,
    outputSchema: z.object({ success: z.boolean() }),
  },
  async (entry) => {
    await ensureFileExists();
    const csvRow = toCsvRow(entry);
    await fs.appendFile(historyFilePath, `${csvRow}\n`, 'utf8');
    return { success: true };
  }
);


export const getHistory = ai.defineTool(
    {
        name: 'getHistory',
        description: 'Reads all mapping entries from the history CSV file.',
        inputSchema: z.object({}),
        outputSchema: z.array(HistoryCsvRecordSchema),
    },
    async () => {
        await ensureFileExists();
        const fileContent = await fs.readFile(historyFilePath, 'utf8');
        try {
            return parseCsv(fileContent);
        } catch (error) {
            console.error("Error parsing CSV:", error);
            // If parsing fails, return an empty array to prevent crashing the app.
            return [];
        }
    }
);

export const deleteHistoryEntry = ai.defineTool(
    {
        name: 'deleteHistoryEntry',
        description: 'Deletes an entry from the history CSV file by ID.',
        inputSchema: z.object({ id: z.string() }),
        outputSchema: z.object({ success: z.boolean() }),
    },
    async ({ id }) => {
        await ensureFileExists();
        const fileContent = await fs.readFile(historyFilePath, 'utf8');
        const history = parseCsv(fileContent);
        const updatedHistory = history.filter(entry => entry.id !== id);
        return await rewriteHistoryCsv(updatedHistory);
    }
);
