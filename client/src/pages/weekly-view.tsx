import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, ClipboardCheck, Pill } from "lucide-react";
import { DayNames, DayNamesShort } from "@shared/schema";
import type { RoutineItem } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function WeeklyView() {
  const [, setLocation] = useLocation();
  const [applyToAllDay, setApplyToAllDay] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: allRoutines, isLoading } = useQuery<RoutineItem[]>({
    queryKey: ['/api/routines/all'],
  });

  const applyToAllMutation = useMutation({
    mutationFn: async (sourceDayOfWeek: number) => {
      return await apiRequest('POST', '/api/routines/apply-to-all', { sourceDayOfWeek });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/routines'] });
      queryClient.invalidateQueries({ queryKey: ['/api/routines/all'] });
      toast({
        title: "Success",
        description: "Routine applied to all days successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to apply routine to all days",
        variant: "destructive",
      });
    },
  });

  const handleApplyToAll = (dayOfWeek: number) => {
    setApplyToAllDay(dayOfWeek);
  };

  const confirmApplyToAll = () => {
    if (applyToAllDay !== null) {
      applyToAllMutation.mutate(applyToAllDay);
      setApplyToAllDay(null);
    }
  };

  const routinesByDay = new Map<number, RoutineItem[]>();
  allRoutines?.forEach((routine) => {
    const day = routine.dayOfWeek;
    if (!routinesByDay.has(day)) {
      routinesByDay.set(day, []);
    }
    routinesByDay.get(day)?.push(routine);
  });

  routinesByDay.forEach((routines) => {
    routines.sort((a, b) => a.startTime.localeCompare(b.startTime));
  });

  const today = new Date().getDay();

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2">Weekly View</h1>
          <p className="text-sm text-muted-foreground">
            Manage your routine across the entire week
          </p>
        </div>

        {/* Week Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => {
              const dayRoutines = routinesByDay.get(dayOfWeek) || [];
              const isToday = dayOfWeek === today;

              return (
                <Card
                  key={dayOfWeek}
                  className={`p-4 hover-elevate cursor-pointer ${
                    isToday ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setLocation('/')}
                  data-testid={`card-day-${dayOfWeek}`}
                >
                  {/* Day Header */}
                  <div className="mb-4 pb-3 border-b">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold">
                          {DayNames[dayOfWeek]}
                        </h3>
                        {isToday && (
                          <Badge variant="secondary" className="mt-1 text-xs">
                            Today
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {dayRoutines.length} item{dayRoutines.length !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>

                  {/* Routine List */}
                  <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                    {dayRoutines.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-4">
                        No routines scheduled
                      </p>
                    ) : (
                      dayRoutines.map((routine) => (
                        <div
                          key={routine.id}
                          className={`p-2 rounded border-l-2 ${
                            routine.type === 'task'
                              ? 'border-l-chart-1 bg-chart-1/5'
                              : 'border-l-chart-2 bg-chart-2/5'
                          }`}
                          data-testid={`routine-preview-${routine.id}`}
                        >
                          <div className="flex items-start gap-2">
                            {routine.type === 'task' ? (
                              <ClipboardCheck className="h-3 w-3 text-chart-1 flex-shrink-0 mt-0.5" />
                            ) : (
                              <Pill className="h-3 w-3 text-chart-2 flex-shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium truncate">
                                {routine.type === 'task'
                                  ? routine.taskName
                                  : routine.medicineName}
                              </p>
                              <p className="text-xs font-mono text-muted-foreground">
                                {routine.startTime}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Apply to All Button */}
                  {dayRoutines.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full gap-2 text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyToAll(dayOfWeek);
                      }}
                      data-testid={`button-apply-to-all-${dayOfWeek}`}
                    >
                      <Copy className="h-3 w-3" />
                      Apply to All Days
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {/* Apply to All Confirmation */}
        <AlertDialog
          open={applyToAllDay !== null}
          onOpenChange={(open) => !open && setApplyToAllDay(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Apply to All Days?</AlertDialogTitle>
              <AlertDialogDescription>
                This will copy all routine items from {applyToAllDay !== null ? DayNames[applyToAllDay] : ''} to 
                all other days of the week. This action will replace existing routines on other days.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-apply">Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmApplyToAll} data-testid="button-confirm-apply">
                Apply to All
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
