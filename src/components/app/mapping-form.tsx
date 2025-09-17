
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Leaf, Droplets, Scale, Shield, BookText, Languages } from "lucide-react";
import type { SystemOption } from "@/lib/types";
import { Combobox } from './combobox';


const formSchema = z.object({
  patientId: z.string().min(1, "Patient ID is required."),
  language: z.string({
    required_error: "Please select a language.",
  }),
  system: z.enum(["Ayurveda", "Unani", "Siddha", "Homeopathy", "ICD"], {
    required_error: "You need to select a system.",
  }),
  diagnosis: z.string().min(3, "Diagnosis must be at least 3 characters.").max(500),
});

export type MappingFormValues = z.infer<typeof formSchema>;

interface MappingFormProps {
  onSubmit: (values: MappingFormValues) => void;
  isLoading: boolean;
}

const languageOptions = [
    { value: "English", label: "English" },
    { value: "Hindi", label: "Hindi" },
    { value: "Bengali", label: "Bengali" },
    { value: "Marathi", label: "Marathi" },
    { value: "Telugu", label: "Telugu" },
    { value: "Tamil", label: "Tamil" },
    { value: "Gujarati", label: "Gujarati" },
    { value: "Urdu", label: "Urdu" },
    { value: "Kannada", label: "Kannada" },
    { value: "Odia", label: "Odia" },
    { value: "Malayalam", label: "Malayalam" },
    { value: "Punjabi", label: "Punjabi" },
    { value: "Assamese", label: "Assamese" },
];

const systemOptions: { value: SystemOption; label: string; icon: React.ReactNode }[] = [
  { value: "Ayurveda", label: "Ayurveda", icon: <Leaf className="mr-2 h-4 w-4" /> },
  { value: "Unani", label: "Unani", icon: <Scale className="mr-2 h-4 w-4" /> },
  { value: "Siddha", label: "Siddha", icon: <Shield className="mr-2 h-4 w-4" /> },
  { value: "Homeopathy", label: "Homeopathy", icon: <Droplets className="mr-2 h-4 w-4" /> },
  { value: "ICD", label: "ICD", icon: <BookText className="mr-2 h-4 w-4" /> },
];

export function MappingForm({ onSubmit, isLoading }: MappingFormProps) {
  const form = useForm<MappingFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      patientId: "P12345",
      language: "English",
      diagnosis: "Ama Vata",
      system: "Ayurveda",
    },
  });

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Diagnosis Mapping</CardTitle>
        <CardDescription>Enter patient and diagnosis details to find the corresponding ICD-11 code.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="patientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Patient ID</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., P12345" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="language"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Language</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                         <Languages className="mr-2 h-4 w-4" />
                        <SelectValue placeholder="Select a language" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {languageOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                           <div className="flex items-center">{option.label}</div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="system"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>System</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a traditional medicine system" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {systemOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                           <div className="flex items-center">{option.icon} {option.label}</div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="diagnosis"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Diagnosis</FormLabel>
                   <Combobox
                    system={form.watch('system')}
                    value={field.value}
                    onChange={field.onChange}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Mapping...
                </>
              ) : (
                "Map Diagnosis"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
