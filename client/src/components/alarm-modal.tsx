import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, Clock, ChevronDown } from "lucide-react";
import type { RoutineItem } from "@shared/schema";

interface AlarmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: RoutineItem | null;
  onDismiss: () => void;
  onSnooze: (minutes: number) => void;
}

export function AlarmModal({ open, onOpenChange, item, onDismiss, onSnooze }: AlarmModalProps) {
  if (!item) return null;

  const isTask = item.type === 'task';
  const title = isTask ? item.taskName : item.medicineName;

  const handleSnooze = (minutes: number) => {
    onSnooze(minutes);
    onOpenChange(false);
  };

  const handleDismiss = () => {
    onDismiss();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-8" aria-live="assertive">
        <div className="flex flex-col items-center text-center gap-6">
          {/* Icon */}
          <div className="rounded-full bg-primary/10 p-4 animate-pulse">
            <Bell className="h-16 w-16 text-primary" />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <DialogTitle className="text-2xl font-semibold">
              {title}
            </DialogTitle>
            <p className="text-lg font-mono text-muted-foreground">
              <Clock className="inline h-4 w-4 mr-1" />
              {item.startTime}
            </p>
          </div>

          {/* Type badge */}
          <div className="px-4 py-2 rounded-md bg-muted">
            <span className="text-sm font-medium">
              {isTask ? 'Task' : 'Medication'}
            </span>
          </div>

          {/* Why */}
          {item.why && (
            <p className="text-sm text-muted-foreground max-w-sm">
              {item.why}
            </p>
          )}

          {/* Medication details */}
          {!isTask && (
            <div className="w-full space-y-2 bg-card p-4 rounded-lg border">
              {item.dosage && (
                <p className="text-base font-mono text-card-foreground">
                  <span className="font-medium">Dosage:</span> {item.dosage}
                </p>
              )}
              {item.instructions && (
                <p className="text-sm text-muted-foreground italic">
                  {item.instructions}
                </p>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2 w-full">
            <Button 
              variant="outline" 
              className="flex-1 px-6 py-3 text-base font-semibold"
              onClick={handleDismiss}
              data-testid="button-dismiss-alarm"
            >
              Dismiss
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  className="flex-1 px-6 py-3 text-base gap-2"
                  data-testid="button-snooze-alarm"
                >
                  Snooze
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem 
                  className="text-sm py-2 px-4 cursor-pointer"
                  onClick={() => handleSnooze(5)}
                  data-testid="button-snooze-5"
                >
                  5 minutes
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-sm py-2 px-4 cursor-pointer"
                  onClick={() => handleSnooze(10)}
                  data-testid="button-snooze-10"
                >
                  10 minutes
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-sm py-2 px-4 cursor-pointer"
                  onClick={() => handleSnooze(15)}
                  data-testid="button-snooze-15"
                >
                  15 minutes
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
