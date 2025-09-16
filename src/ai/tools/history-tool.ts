'use server';
/**
 * @fileOverview Tools for reading from and writing to a patient history CSV file.
 *
 * - updateHistory - Appends a new record to the history CSV.
 * - getHistory - Reads all records from the history CSV.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { MappingHistoryEntrySchema } from '@/lib/types';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

const historyFilePath = path.join(process.cwd(), 'src', 'data', 'history.csv');
const historyDir = path.dirname(historyFilePath);

const HistoryCsvRecordSchema = MappingHistoryEntrySchema.extend({
  timestamp: z.string(),
});
type HistoryCsvRecord = z.infer<typeof HistoryCsvRecordSchema>;

const UpdateHistoryInputSchema = MappingHistoryEntrySchema.omit({ timestamp: true }).extend({
    timestamp: z.string().datetime(),
});

// Ensure the data directory exists
async function ensureDirectoryExists() {
  try {
    await fs.access(historyDir);
  } catch {
    await fs.mkdir(historyDir, { recursive: true });
  }
}

// Ensure the CSV file exists with headers
async function ensureFileExists() {
  await ensureDirectoryExists();
  try {
    await fs.access(historyFilePath);
  } catch {
    const header = 'id,patientId,diagnosis,system,mappedCode,timestamp\n';
    await fs.writeFile(historyFilePath, header, 'utf8');
  }
}

function toCsvRow(entry: z.infer<typeof UpdateHistoryInputSchema>): string {
    const values = [
        entry.id,
        entry.patientId,
        `"${entry.diagnosis.replace(/"/g, '""')}"`, // Handle quotes in diagnosis
        entry.system,
        entry.mappedCode,
        entry.timestamp,
    ];
    return values.join(',');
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
    await fs.appendFile(historyFilePath, `\n${csvRow}`, 'utf8');
    return { success: true };
  }
);

function parseCsv(csv: string): HistoryCsvRecord[] {
    const lines = csv.trim().split('\n');
    if (lines.length < 2) return []; // No data beyond header

    const header = lines[0].split(',').map(h => h.trim());
    const records = lines.slice(1).map(line => {
        // Simple split, handles quoted diagnosis. It assumes other fields don't have commas.
        const values = line.match(/(?:"[^"]*"|[^,]+)/g) || [];

        const record: any = {};
        header.forEach((key, i) => {
            const value = values[i] || '';
            // Remove quotes from diagnosis if present
            record[key] = (key === 'diagnosis') ? value.replace(/^"|"$/g, '').replace(/""/g, '"') : value;
        });
        return record;
    });

    return records.map(r => HistoryCsvRecordSchema.parse({
        id: r.id,
        patientId: r.patientId,
        diagnosis: r.diagnosis || "",
        system: r.system,
        mappedCode: r.mappedCode,
        timestamp: r.timestamp,
    }));
}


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
        return parseCsv(fileContent);
    }
);
