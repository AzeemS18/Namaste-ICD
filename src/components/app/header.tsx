import { Stethoscope } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b bg-card shadow-sm sticky top-0 z-10 bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-start px-4 md:px-6">
        <div className="flex items-center gap-3">
          <Stethoscope className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
            MediLexicon
          </h1>
        </div>
      </div>
    </header>
  );
}
