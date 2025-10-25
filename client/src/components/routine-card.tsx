import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Clock, Pill, ClipboardCheck, ArrowUp, Minus, ArrowDown } from "lucide-react";
import type { RoutineItem } from "@shared/schema";
import { useState } from "react";

interface RoutineCardProps {
  item: RoutineItem;
  onEdit: (item: RoutineItem) => void;
  onDelete: (id: string) => void;
}

export function RoutineCard({ item, onEdit, onDelete }: RoutineCardProps) {
  const [showFullWhy, setShowFullWhy] = useState(false);
  const isTask = item.type === 'task';
  const isMedication = item.type === 'medication';
  
  const priorityConfig = {
    high: { icon: ArrowUp, className: "bg-destructive/10 text-destructive border-destructive/20" },
    medium: { icon: Minus, className: "bg-chart-4/10 text-chart-4 border-chart-4/20" },
    low: { icon: ArrowDown, className: "bg-muted text-muted-foreground border-muted-foreground/20" },
  };

  const priority = item.priority as 'high' | 'medium' | 'low' | undefined;
  const PriorityIcon = priority ? priorityConfig[priority].icon : null;

  const whyPreview = item.why.length > 100 ? item.why.slice(0, 100) + '...' : item.why;
  const needsReadMore = item.why.length > 100;

  return (
    <Card 
      className={`p-4 hover-elevate ${
        isTask ? 'border-l-4 border-l-chart-1' : 
        isMedication ? 'border-l-4 border-l-chart-2' : ''
      }`}
      data-testid={`card-routine-${item.id}`}
    >
      <div className="flex gap-4">
        {/* Time indicator */}
        <div className="w-20 flex-shrink-0">
          <div className="text-sm font-mono text-foreground">{item.startTime}</div>
          <div className="text-xs font-mono text-muted-foreground">{item.endTime}</div>
        </div>

        {/* Content area */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 mb-2">
            {isTask && <ClipboardCheck className="h-5 w-5 text-chart-1 flex-shrink-0 mt-0.5" />}
            {isMedication && <Pill className="h-5 w-5 text-chart-2 flex-shrink-0 mt-0.5" />}
            <h3 className="text-lg font-medium text-card-foreground flex-1">
              {isTask ? item.taskName : item.medicineName}
            </h3>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {item.duration && (
              <Badge variant="secondary" className="px-2 py-1 text-xs font-mono rounded-full" data-testid={`badge-duration-${item.id}`}>
                <Clock className="h-3 w-3 mr-1" />
                {item.duration} min
              </Badge>
            )}
            
            {priority && PriorityIcon && (
              <Badge 
                className={`px-2 py-1 text-xs font-semibold uppercase rounded ${priorityConfig[priority].className}`}
                data-testid={`badge-priority-${item.id}`}
              >
                <PriorityIcon className="h-3 w-3 mr-1" />
                {priority}
              </Badge>
            )}

            {isMedication && item.dosage && (
              <Badge variant="outline" className="px-2 py-1 text-xs rounded border-chart-2/30 bg-chart-2/5 text-chart-2" data-testid={`badge-dosage-${item.id}`}>
                {item.dosage}
              </Badge>
            )}

            {isMedication && item.frequency && (
              <Badge variant="outline" className="px-2 py-1 text-xs rounded border-chart-2/30 bg-chart-2/5 text-chart-2">
                {item.frequency}
              </Badge>
            )}
          </div>

          {/* Instructions for medication */}
          {isMedication && item.instructions && (
            <p className="text-sm text-muted-foreground mb-2 italic">
              {item.instructions}
            </p>
          )}

          {/* Why field */}
          <div className="text-sm text-card-foreground">
            <span className="font-medium text-muted-foreground">Why: </span>
            {showFullWhy ? item.why : whyPreview}
            {needsReadMore && (
              <button 
                onClick={() => setShowFullWhy(!showFullWhy)}
                className="ml-2 text-primary hover:underline text-xs font-medium"
                data-testid={`button-read-more-${item.id}`}
              >
                {showFullWhy ? 'Show less' : 'Read more'}
              </button>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 flex-shrink-0">
          <Button 
            size="icon" 
            variant="ghost"
            onClick={() => onEdit(item)}
            data-testid={`button-edit-${item.id}`}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button 
            size="icon" 
            variant="ghost"
            onClick={() => onDelete(item.id)}
            data-testid={`button-delete-${item.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
