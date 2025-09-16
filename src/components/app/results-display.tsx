import type { SuggestionResult } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Info, PlusCircle, BookText, Pill } from "lucide-react";
import { Separator } from "@/components/ui/separator";


interface ResultsDisplayProps {
  result: SuggestionResult;
  onUpdateRecord: () => void;
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b py-2 text-sm last:border-b-0">
      <p className="font-medium text-muted-foreground">{label}</p>
      <p className="font-semibold text-right">{value}</p>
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
      <div className="text-sm text-muted-foreground prose prose-sm max-w-none whitespace-pre-wrap">
        {children}
      </div>
    </div>
  )
}

export function ResultsDisplay({ result, onUpdateRecord }: ResultsDisplayProps) {
  const { originalQuery, suggestedCodes } = result;
  const topSuggestion = suggestedCodes[0];

  return (
    <div className="space-y-6">
       {topSuggestion ? (
         <Card className="shadow-lg">
           <CardHeader>
             <CardTitle className="font-headline">Mapping Result</CardTitle>
             <CardDescription>
               Top suggestion for patient '{originalQuery.patientId}'.
             </CardDescription>
           </CardHeader>
           <CardContent className="space-y-4">
            <div className="space-y-2">
              <ResultRow label="Patient ID" value={originalQuery.patientId} />
              <ResultRow label="Original Diagnosis" value={originalQuery.diagnosis} />
              <div className="border-b py-2 text-sm">
                 <p className="font-medium text-muted-foreground">Mapped Code</p>
                 <div className="text-right">
                    <p className="font-semibold">{`${topSuggestion.code} (${topSuggestion.standard})`}</p>
                    <p className="text-muted-foreground">{topSuggestion.description}</p>
                 </div>
              </div>
            </div>
            
            <Separator />
            
            <Section title="Condition Description" icon={<BookText className="h-5 w-5 text-primary" />}>
              <div>{topSuggestion.detailedDescription}</div>
            </Section>

            <Separator />

            <Section title="Suggested Prescription" icon={<Pill className="h-5 w-5 text-primary" />}>
                <div>{topSuggestion.prescription}</div>
            </Section>

           </CardContent>
           <CardFooter>
             <Button onClick={onUpdateRecord} className="w-full">
               <PlusCircle className="mr-2 h-4 w-4" />
               Update Record
             </Button>
           </CardFooter>
         </Card>
       ) : (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>No Suggestions Found</AlertTitle>
          <AlertDescription>
            The AI could not find any relevant ICD-11/TM2 codes for the provided diagnosis. Please try rephrasing the diagnosis or checking the system.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
