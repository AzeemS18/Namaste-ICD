"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "./scroll-area";

interface ComboboxProps {
    options: { value: string; label: string }[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    isLoading?: boolean;
}

export function Combobox({ options, value, onChange, placeholder, isLoading }: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  
  // By using the 'value' prop from the form directly in CommandInput
  // and calling 'onChange' on every change, we ensure the form state is always in sync.
  const handleValueChange = (search: string) => {
    onChange(search);
  };

  const handleSelect = (currentValue: string) => {
    // When an item is selected from the list, we find its label to display.
    const selectedOption = options.find(option => option.value.toLowerCase() === currentValue.toLowerCase());
    const finalValue = selectedOption ? selectedOption.label : currentValue;
    onChange(finalValue);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative">
        <Command>
            <CommandInput 
                value={value}
                onValueChange={handleValueChange}
                placeholder={placeholder || "Select an option..."}
            />
        </Command>

        <PopoverTrigger asChild>
            <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full justify-between opacity-0 absolute inset-0"
            >
                {value
                ? options.find((option) => option.value === value)?.label
                : placeholder || "Select an option..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
        </PopoverTrigger>

      </div>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandList>
            {isLoading && (
              <div className="p-2 flex items-center justify-center">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
            )}
            {!isLoading && value.length > 2 && options.length === 0 && (
                <CommandEmpty>No results found.</CommandEmpty>
            )}
            <ScrollArea className="max-h-60">
                <CommandGroup>
                {options.map((option) => (
                    <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={handleSelect}
                    >
                    <Check
                        className={cn(
                        "mr-2 h-4 w-4",
                        value === option.value ? "opacity-100" : "opacity-0"
                        )}
                    />
                    {option.label}
                    </CommandItem>
                ))}
                </CommandGroup>
            </ScrollArea>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
