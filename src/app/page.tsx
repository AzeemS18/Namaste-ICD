'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/app/header';
import { MappingForm, type MappingFormValues } from '@/components/app/mapping-form';
import { ResultsDisplay } from '@/components/app/results-display';
import { HistoryTable } from '@/components/app/history-table';
import type { MappingHistoryEntry, SuggestionResult } from '@/lib/types';
import { suggestIcdCodes } from '@/ai/flows/suggest-icd-codes';
import { useToast } from "@/hooks/use-toast";
import { Card, CardFooter, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getHistory, updateHistory } from '@/ai/tools/history-tool';

function ResultsSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-3/4 mt-2" />
        </CardHeader>
      </Card>
      <div className="space-y-4">
        {[...Array(2)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-4 w-full mt-2" />
              <Skeleton className="h-4 w-5/6 mt-1" />
            </CardHeader>
            <CardFooter>
              <div className="w-full space-y-2">
                <Skeleton className="h-4 w-1/5" />
                <Skeleton className="h-4 w-full" />
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SuggestionResult | null>(null);
  const [history, setHistory] = useState<MappingHistoryEntry[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    async function loadHistory() {
      try {
        const historyData = await getHistory({});
        // The history from CSV is string-based, convert timestamp back to Date object
        const parsedHistory = historyData.map(entry => ({
          ...entry,
          timestamp: new Date(entry.timestamp)
        })).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
        setHistory(parsedHistory);
      } catch (error) {
        console.error("Failed to load history:", error);
        toast({
          variant: "destructive",
          title: "Could not load history",
          description: "There was a problem loading past mappings.",
        });
      }
    }
    loadHistory();
  }, [toast]);

  const handleFormSubmit = async (data: MappingFormValues) => {
    setIsLoading(true);
    setResult(null);
    try {
      const aiResponse = await suggestIcdCodes({ diagnosis: data.diagnosis, system: data.system });

      const suggestionResult: SuggestionResult = {
        ...aiResponse,
        originalQuery: data,
      };
      setResult(suggestionResult);

      if (aiResponse.suggestedCodes && aiResponse.suggestedCodes.length > 0) {
        const newHistoryEntry: MappingHistoryEntry = {
          id: `${Date.now()}`,
          patientId: data.patientId,
          diagnosis: data.diagnosis,
          system: data.system,
          mappedCode: aiResponse.suggestedCodes[0].code,
          timestamp: new Date(),
        };
        
        // Save to CSV and update local state
        await updateHistory(newHistoryEntry);
        setHistory(prev => [newHistoryEntry, ...prev].slice(0, 10)); // Keep history to 10 items

      } else {
        toast({
          title: "No suggestions found",
          description: "The AI could not find relevant ICD-11/TM2 codes.",
        });
      }
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Failed to fetch suggestions. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-6">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <MappingForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>
          <div className="lg:col-span-3">
            <div className="space-y-6">
              {isLoading && <ResultsSkeleton />}
              {result && <ResultsDisplay result={result} />}
              {!isLoading && !result && <HistoryTable history={history} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
