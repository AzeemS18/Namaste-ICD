import type { MappingHistoryEntry } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { BookText, Pill } from "lucide-react";
import { format } from 'date-fns';


interface HistoryDetailDialogProps {
  entry: MappingHistoryEntry;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

function DetailRow({ label, value, isBadge }: { label: string; value: string; isBadge?: boolean }) {
  return (
    <div className="flex justify-between items-start border-b py-2 text-sm last:border-b-0">
      <p className="font-medium text-muted-foreground">{label}</p>
      <div className="text-right">
        {isBadge ? <Badge variant="outline">{value}</Badge> : <p className="font-semibold">{value || 'N/A'}</p>}
      </div>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <h3 className="font-semibold text-base">{title}</h3>
      </div>
      <div className="text-sm text-muted-foreground prose prose-sm max-w-none bg-muted/50 p-3 rounded-md whitespace-pre-wrap">
        {children ? <div>{children}</div> : <p className="italic">No information provided.</p>}
      </div>
    </div>
  )
}


export function HistoryDetailDialog({ entry, isOpen, onOpenChange }: HistoryDetailDialogProps) {
  
  const mmsName = entry.mmsName || entry.detailedDescription.split('\n')[0].replace('*','').trim()

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Mapping Details</DialogTitle>
          <DialogDescription>
            Complete details for patient '{entry.patientId}' from {format(entry.timestamp, "PPP p")}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
          <div className="space-y-1">
            <DetailRow label="Patient ID" value={entry.patientId} />
            <DetailRow label="Diagnosis" value={entry.diagnosis} />
            <DetailRow label="System" value={entry.system} isBadge />
            {entry.mmsCode && <DetailRow label="ICD-11 MMS Code" value={entry.mmsCode} />}
            {mmsName && <DetailRow label="ICD-11 Name" value={mmsName} />}
            {entry.tm2Code && <DetailRow label="TM2 Code" value={entry.tm2Code} />}
            {entry.tm2Name && <DetailRow label="TM2 Name" value={entry.tm2Name} />}
          </div>

          <Separator />

          <Section title="Condition Description" icon={<BookText className="h-5 w-5 text-primary" />}>
            {entry.detailedDescription}
          </Section>

          <Separator />

          <Section title="Suggested Prescription" icon={<Pill className="h-5 w-5 text-primary" />}>
            {entry.prescription}
          </Section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
