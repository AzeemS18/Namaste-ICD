
'use client';

import { useState } from 'react';
import { Header } from '@/components/app/header';
import { MappingForm, type MappingFormValues } from '@/components/app/mapping-form';
import { ResultsDisplay } from '@/components/app/results-display';
import type { SuggestionResult } from '@/lib/types';
import { suggestIcdCodes } from '@/ai/flows/suggest-icd-codes';
import { useToast } from "@/hooks/use-toast";
import { Card, CardFooter, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MessageSquareText } from 'lucide-react';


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

function WelcomeMessage() {
  return (
    <div className="text-center text-muted-foreground py-12">
        <MessageSquareText className="mx-auto h-12 w-12" />
        <h2 className="text-xl font-semibold mt-4">Welcome to MediLexicon</h2>
        <p className="mt-2">Your smart code mapping assistant.</p>
        <p>Enter a diagnosis to find its corresponding ICD-11 code.</p>
    </div>
  )
}

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SuggestionResult | null>(null);
  const { toast } = useToast();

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

      if (!aiResponse.suggestedCodes || aiResponse.suggestedCodes.length === 0) {
        toast({
          title: "No suggestions found",
          description: "The AI could not find relevant ICD-11 codes.",
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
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
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <aside className="lg:col-span-2">
            <div className="sticky top-24">
              <MappingForm onSubmit={handleFormSubmit} isLoading={isLoading} />
            </div>
          </aside>
          <div className="lg:col-span-3">
            <div className="space-y-8">
              {isLoading && <ResultsSkeleton />}
              {result && <ResultsDisplay result={result} />}
              {!isLoading && !result && <WelcomeMessage />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
