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

// CSV record needs all fields to be strings.
const HistoryCsvRecordSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  diagnosis: z.string(),
  system: z.string(),
  mappedCode: z.string(),
  standard: z.string(),
  timestamp: z.string(),
  detailedDescription: z.string(),
  prescription: z.string(),
  tm2Code: z.string().optional(),
  tm2Name: z.string().optional(),
  mmsCode: z.string().optional(),
  mmsName: z.string().optional(),
});
type HistoryCsvRecord = z.infer<typeof HistoryCsvRecordSchema>;

const UpdateHistoryInputSchema = HistoryCsvRecordSchema.extend({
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

const csvHeader = 'id,patientId,diagnosis,system,mappedCode,standard,timestamp,detailedDescription,prescription,tm2Code,tm2Name,mmsCode,mmsName';

// Ensure the CSV file exists with headers
async function ensureFileExists() {
  await ensureDirectoryExists();
  try {
    await fs.access(historyFilePath);
  } catch {
    await fs.writeFile(historyFilePath, `${csvHeader}\n`, 'utf8');
  }
}

function escapeCsvCell(cellValue: string | undefined | null): string {
    if (cellValue === undefined || cellValue === null) {
        return '';
    }
    const str = String(cellValue);
    // If the string contains a comma, double quote, or newline, wrap it in double quotes.
    if (/[",\n]/.test(str)) {
        // Within a double-quoted string, double quotes must be escaped by another double quote.
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}


function toCsvRow(entry: HistoryCsvRecord): string {
    const values = [
        entry.id,
        entry.patientId,
        entry.diagnosis,
        entry.system,
        entry.mappedCode,
        entry.standard,
        entry.timestamp,
        entry.detailedDescription,
        entry.prescription,
        entry.tm2Code,
        entry.tm2Name,
        entry.mmsCode,
        entry.mmsName,
    ].map(escapeCsvCell);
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
             if (values.length > header.length) {
                // handle case where description or prescription has unescaped newlines
                const fixedValues = [];
                let currentVal = '';
                let inQuotes = false;
                for (const val of line.split(',')) {
                    if (!inQuotes && (val.startsWith('"') && !val.endsWith('"'))) {
                        inQuotes = true;
                        currentVal = val;
                    } else if (inQuotes && val.endsWith('"')) {
                        inQuotes = false;
                        currentVal += ',' + val;
                        fixedValues.push(currentVal);
                        currentVal = '';
                    } else if (inQuotes) {
                         currentVal += ',' + val;
                    } else {
                        fixedValues.push(val);
                    }
                }
                values.splice(0, values.length, ...fixedValues);
             }
            const record: any = {};
            header.forEach((key, i) => {
                const value = values[i] || '';
                // Remove quotes and un-escape double quotes
                record[key] = value.startsWith('"') && value.endsWith('"') 
                    ? value.slice(1, -1).replace(/""/g, '"')
                    : value;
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
