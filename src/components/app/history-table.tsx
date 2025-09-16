import type { MappingHistoryEntry } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from 'date-fns';

interface HistoryTableProps {
  history: MappingHistoryEntry[];
}

export function HistoryTable({ history }: HistoryTableProps) {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Recent Mappings</CardTitle>
        <CardDescription>
          A log of the most recent mappings performed in this session.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient ID</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>System</TableHead>
                  <TableHead>Mapped Code</TableHead>
                  <TableHead className="text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.patientId}</TableCell>
                    <TableCell>{entry.diagnosis}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{entry.system}</Badge>
                    </TableCell>
                    <TableCell className="font-code">{entry.mappedCode}</TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {formatDistanceToNow(entry.timestamp, { addSuffix: true })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-12">
            <p className="text-lg">No mappings have been performed yet.</p>
            <p>Fill out the form to get started.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
