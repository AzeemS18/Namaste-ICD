
"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { suggestDiagnoses } from "@/ai/flows/suggest-diagnoses"
import { useDebounce } from "@/hooks/use-debounce"
import { SystemOption } from "@/lib/types"

interface ComboboxProps {
    system: SystemOption;
    value: string;
    onChange: (value: string) => void;
}

export function Combobox({ system, value, onChange}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");

  // The debounced value is used to trigger the API call
  const debouncedValue = useDebounce(inputValue, 300);

  React.useEffect(() => {
    async function fetchSuggestions() {
      // Only fetch if the popover is open and there's text
      if (!open || debouncedValue.length < 2) {
        setSuggestions([]);
        return;
      }
      setIsLoading(true);
      try {
        const response = await suggestDiagnoses({
          partialDiagnosis: debouncedValue,
          system,
        });
        setSuggestions(response.suggestions || []);
      } catch (error) {
        console.error("Failed to fetch suggestions:", error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSuggestions();
  }, [debouncedValue, system, open]);


  const handleSelect = (currentValue: string) => {
    onChange(currentValue); // Update RHF state
    setInputValue(currentValue);
    setOpen(false);
  }

  const handleInputChange = (newInputValue: string) => {
    setInputValue(newInputValue);
    onChange(newInputValue); // Directly update the form state as user types
    if (!open) {
      setOpen(true);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {/* This button is just the trigger, the actual input is inside the PopoverContent */}
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          onClick={() => setOpen(!open)}
        >
          <span className="truncate">{value ? value : "Select or type diagnosis..."}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput
            placeholder="Search diagnosis..."
            value={inputValue}
            onValueChange={handleInputChange}
          />
          <CommandList>
            {isLoading && <CommandEmpty>Loading...</CommandEmpty>}
            {!isLoading && !suggestions.length && inputValue.length > 1 && <CommandEmpty>No suggestions found.</CommandEmpty>}
            {suggestions.length > 0 && (
              <CommandGroup>
                {suggestions.map((suggestion, index) => (
                  <CommandItem
                    key={`${suggestion}-${index}`}
                    value={suggestion}
                    onSelect={handleSelect}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === suggestion ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {suggestion}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
