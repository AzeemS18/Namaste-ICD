import type { SuggestionResult } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Info, PlusCircle } from "lucide-react";

interface ResultsDisplayProps {
  result: SuggestionResult;
  onUpdateRecord: () => void;
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b py-2 last:border-b-0">
      <p className="font-medium text-muted-foreground">{label}</p>
      <p className="font-semibold text-right">{value}</p>
    </div>
  );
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
               Top AI-powered suggestion for patient '{originalQuery.patientId}'.
             </CardDescription>
           </CardHeader>
           <CardContent className="space-y-2 text-sm">
            <ResultRow label="Patient ID" value={originalQuery.patientId} />
            <ResultRow label="Original Diagnosis" value={originalQuery.diagnosis} />
            <ResultRow label="Mapped Code" value={topSuggestion.code} />
            <ResultRow label="Description" value={topSuggestion.description} />
            <ResultRow label="Standard" value="ICD-11 TM2" />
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