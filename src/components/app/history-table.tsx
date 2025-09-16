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
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';

interface HistoryTableProps {
  history: MappingHistoryEntry[];
  onDelete: (id: string) => void;
  onRowDoubleClick: (entry: MappingHistoryEntry) => void;
}

export function HistoryTable({ history, onDelete, onRowDoubleClick }: HistoryTableProps) {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Recent Mappings</CardTitle>
        <CardDescription>
          A log of the most recent mappings performed. Double-click a row to see details.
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
                  <TableHead>Time</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((entry) => (
                  <TableRow key={entry.id} onDoubleClick={() => onRowDoubleClick(entry)} className="cursor-pointer">
                    <TableCell className="font-medium">{entry.patientId}</TableCell>
                    <TableCell>{entry.diagnosis}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{entry.system}</Badge>
                    </TableCell>
                    <TableCell className="font-code">
                      <div>{`${entry.mappedCode} (${entry.standard})`}</div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDistanceToNow(entry.timestamp, { addSuffix: true })}
                    </TableCell>
                    <TableCell className="text-right">
                       <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onDelete(entry.id); }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                        <span className="sr-only">Delete</span>
                      </Button>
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
