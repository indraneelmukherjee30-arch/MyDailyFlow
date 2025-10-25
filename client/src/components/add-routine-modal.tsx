import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { RoutineItem } from "@shared/schema";

const formSchema = z.object({
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  type: z.enum(['task', 'medication']),
  taskName: z.string().optional(),
  duration: z.string().optional(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  medicineName: z.string().optional(),
  dosage: z.string().optional(),
  frequency: z.string().optional(),
  instructions: z.string().optional(),
  why: z.string().min(1, "Please explain why this is important"),
}).refine((data) => {
  if (data.type === 'task') {
    return !!data.taskName;
  }
  return true;
}, {
  message: "Task name is required",
  path: ["taskName"],
}).refine((data) => {
  if (data.type === 'medication') {
    return !!data.medicineName;
  }
  return true;
}, {
  message: "Medicine name is required",
  path: ["medicineName"],
});

type FormValues = z.infer<typeof formSchema>;

interface AddRoutineModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  dayOfWeek: number;
  editItem?: RoutineItem | null;
}

export function AddRoutineModal({ open, onOpenChange, onSubmit, dayOfWeek, editItem }: AddRoutineModalProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startTime: '',
      endTime: '',
      type: 'task',
      taskName: '',
      duration: '',
      priority: 'medium',
      medicineName: '',
      dosage: '',
      frequency: '',
      instructions: '',
      why: '',
    },
  });

  // Reset form when modal opens or editItem changes
  useEffect(() => {
    if (open) {
      if (editItem) {
        form.reset({
          startTime: editItem.startTime,
          endTime: editItem.endTime,
          type: editItem.type as 'task' | 'medication',
          taskName: editItem.taskName || '',
          duration: editItem.duration?.toString() || '',
          priority: editItem.priority as 'high' | 'medium' | 'low' | undefined,
          medicineName: editItem.medicineName || '',
          dosage: editItem.dosage || '',
          frequency: editItem.frequency || '',
          instructions: editItem.instructions || '',
          why: editItem.why,
        });
      } else {
        form.reset({
          startTime: '',
          endTime: '',
          type: 'task',
          taskName: '',
          duration: '',
          priority: 'medium',
          medicineName: '',
          dosage: '',
          frequency: '',
          instructions: '',
          why: '',
        });
      }
    }
  }, [open, editItem, form]);

  const watchType = form.watch('type');

  const handleSubmit = (values: FormValues) => {
    const data: any = {
      dayOfWeek,
      startTime: values.startTime,
      endTime: values.endTime,
      type: values.type,
      why: values.why,
      alarmEnabled: 1,
    };
    
    // Add task-specific fields only if it's a task
    if (values.type === 'task') {
      data.taskName = values.taskName;
      if (values.duration) {
        data.duration = parseInt(values.duration);
      }
      if (values.priority) {
        data.priority = values.priority;
      }
    }
    
    // Add medication-specific fields only if it's a medication
    if (values.type === 'medication') {
      data.medicineName = values.medicineName;
      if (values.dosage) {
        data.dosage = values.dosage;
      }
      if (values.frequency) {
        data.frequency = values.frequency;
      }
      if (values.instructions) {
        data.instructions = values.instructions;
      }
    }
    
    onSubmit(data);
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            {editItem ? 'Edit Routine Item' : 'Add Routine Item'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Time Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Time</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} data-testid="input-start-time" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} data-testid="input-end-time" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Type Selection */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Type</h3>
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="task" id="task" data-testid="radio-task" />
                          <Label htmlFor="task" className="text-sm cursor-pointer">Task</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="medication" id="medication" data-testid="radio-medication" />
                          <Label htmlFor="medication" className="text-sm cursor-pointer">Medication</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Task Fields */}
            {watchType === 'task' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Task Details</h3>
                <FormField
                  control={form.control}
                  name="taskName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Task Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Morning workout" {...field} data-testid="input-task-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration (minutes)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="30" {...field} data-testid="input-duration" />
                        </FormControl>
                        <FormDescription className="text-xs">Estimated time to complete</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-priority">
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="low">Low</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Medication Fields */}
            {watchType === 'medication' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Medication Details</h3>
                <FormField
                  control={form.control}
                  name="medicineName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Medicine Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Aspirin" {...field} data-testid="input-medicine-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="dosage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dosage</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 100mg" {...field} data-testid="input-dosage" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="frequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Frequency</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Once daily" {...field} data-testid="input-frequency" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="instructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Instructions</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Take with food" {...field} data-testid="input-instructions" />
                      </FormControl>
                      <FormDescription className="text-xs">Any special instructions</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Why Field - Common */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Context</h3>
              <FormField
                control={form.control}
                name="why"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Why is this important? *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="e.g., Prep for big meeting, Doctor's prescription for blood pressure"
                        className="min-h-24 resize-none"
                        {...field}
                        data-testid="input-why"
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Explain the purpose or motivation for this {watchType}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel">
                Cancel
              </Button>
              <Button type="submit" data-testid="button-submit">
                {editItem ? 'Update' : 'Add'} Routine Item
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
