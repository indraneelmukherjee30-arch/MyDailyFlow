import { Button } from "@/components/ui/button";
import { CalendarPlus } from "lucide-react";

interface EmptyStateProps {
  onAddClick: () => void;
}

export function EmptyState({ onAddClick }: EmptyStateProps) {
  return (
    <div className="min-h-96 flex items-center justify-center">
      <div className="text-center space-y-4 max-w-md">
        <div className="flex justify-center">
          <CalendarPlus className="h-12 w-12 text-muted-foreground" strokeWidth={1.5} />
        </div>
        <h2 className="text-xl font-semibold text-foreground">
          No routine items yet
        </h2>
        <p className="text-sm text-muted-foreground">
          Start building your daily routine by adding tasks and medications. 
          Create a structured schedule that helps you stay organized.
        </p>
        <Button onClick={onAddClick} size="lg" className="mt-4" data-testid="button-add-first-routine">
          Add Your First Routine Item
        </Button>
      </div>
    </div>
  );
}
