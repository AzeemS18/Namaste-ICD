import type { SuggestionResult } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

interface ResultsDisplayProps {
  result: SuggestionResult;
}

export function ResultsDisplay({ result }: ResultsDisplayProps) {
  const { originalQuery, suggestedCodes } = result;

  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.8) return "bg-accent";
    if (confidence > 0.6) return "bg-yellow-500";
    return "bg-orange-500";
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Mapping Result</CardTitle>
          <CardDescription>
            AI-powered suggestions for '{originalQuery.diagnosis}' under the {originalQuery.system} system for patient '{originalQuery.patientId}'.
          </CardDescription>
        </CardHeader>
      </Card>

      {suggestedCodes.length > 0 ? (
        <div className="space-y-4">
          {suggestedCodes.map((suggestion, index) => (
            <Card key={index} className="shadow-md transition-shadow hover:shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="font-code">{suggestion.code}</span>
                  <Badge variant={index === 0 ? "default" : "secondary"}>
                    {index === 0 ? "Top Suggestion" : `Suggestion #${index + 1}`}
                  </Badge>
                </CardTitle>
                <CardDescription>{suggestion.description}</CardDescription>
              </CardHeader>
              <CardFooter>
                <div className="w-full">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-muted-foreground">Confidence</span>
                    <span className="text-sm font-bold text-foreground">{(suggestion.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={suggestion.confidence * 100} className="h-2 [&>div]:bg-primary" />
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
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
