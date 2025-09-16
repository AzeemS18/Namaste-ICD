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
import { getHistory, updateHistory, deleteHistoryEntry } from '@/ai/tools/history-tool';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { HistoryDetailDialog } from '@/components/app/history-detail-dialog';
import { Search } from 'lucide-react';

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
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredHistory, setFilteredHistory] = useState<MappingHistoryEntry[]>([]);
  const [selectedHistoryEntry, setSelectedHistoryEntry] = useState<MappingHistoryEntry | null>(null);
  const { toast } = useToast();

  const loadHistory = async () => {
    try {
      const historyData = await getHistory({});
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
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    const results = history.filter(entry =>
      (entry.patientId && entry.patientId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (entry.diagnosis && entry.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredHistory(results);
  }, [searchTerm, history]);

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
  
  const handleUpdateRecord = async () => {
    if (!result || !result.suggestedCodes || result.suggestedCodes.length === 0) return;

    const { originalQuery, suggestedCodes } = result;
    // Prioritize saving the TM2 code as it's the primary traditional mapping
    const tm2Suggestion = suggestedCodes.find(c => c.standard === 'ICD-11 TM2');
    const mmsSuggestion = suggestedCodes.find(c => c.standard === 'ICD-11 MMS');
    const suggestionToSave = tm2Suggestion || mmsSuggestion;
    
    if (!suggestionToSave) {
        toast({
            variant: "destructive",
            title: "No Code to Save",
            description: "Could not find a valid code to save to history.",
        });
        return;
    }


    const now = new Date();
    const newHistoryEntry: MappingHistoryEntry = {
      id: `${now.getTime()}`,
      patientId: originalQuery.patientId,
      diagnosis: originalQuery.diagnosis,
      system: originalQuery.system,
      mappedCode: suggestionToSave.code,
      standard: suggestionToSave.standard,
      timestamp: now,
      detailedDescription: suggestionToSave.detailedDescription,
      prescription: suggestionToSave.prescription,
      // Store both for detailed view if needed, but primary fields are set by TM2 code
      tm2Code: tm2Suggestion?.code,
      tm2Name: tm2Suggestion?.description,
      mmsCode: mmsSuggestion?.code,
      mmsName: mmsSuggestion?.description,
    };

    try {
      await updateHistory({ 
        ...newHistoryEntry, 
        timestamp: newHistoryEntry.timestamp.toISOString() 
      });
      const updatedHistory = [newHistoryEntry, ...history];
      setHistory(updatedHistory);
      setSearchTerm(""); // Reset search on new submission
      setResult(null); // Clear results to show history again
      toast({
        title: "Record Updated",
        description: "The mapping has been saved to your history.",
      });
    } catch(error) {
       console.error("Error updating history:", error);
        toast({
          variant: "destructive",
          title: "Failed to Update Record",
          description: "There was a problem saving the mapping.",
        });
    }
  };

  const handleDeleteEntry = async (id: string) => {
    try {
      await deleteHistoryEntry({ id });
      const updatedHistory = history.filter(entry => entry.id !== id);
      setHistory(updatedHistory);
       toast({
        title: "Record Deleted",
        description: "The mapping has been removed from your history.",
      });
    } catch (error)
      {
      console.error("Error deleting history entry:", error);
      toast({
        variant: "destructive",
        title: "Failed to Delete",
        description: "There was a problem deleting the mapping.",
      });
    }
  };

  const handleHistoryDoubleClick = (entry: MappingHistoryEntry) => {
    setSelectedHistoryEntry(entry);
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
              {result && <ResultsDisplay result={result} onUpdateRecord={handleUpdateRecord} />}
              {!isLoading && !result && (
                <div className="space-y-6">
                  <div className="relative">
                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by Patient ID or Diagnosis..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full max-w-lg pl-10"
                    />
                  </div>
                  <HistoryTable
                    history={filteredHistory}
                    onDelete={handleDeleteEntry}
                    onRowDoubleClick={handleHistoryDoubleClick}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      {selectedHistoryEntry && (
        <HistoryDetailDialog
          entry={selectedHistoryEntry}
          isOpen={!!selectedHistoryEntry}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setSelectedHistoryEntry(null);
            }
          }}
        />
      )}
    </div>
  );
}
