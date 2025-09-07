import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Plus, Clock } from "lucide-react";
import { insertMedicationSchema, type InsertMedication } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

interface AddMedicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddMedicationModal({ isOpen, onClose }: AddMedicationModalProps) {
  const [reminderTimes, setReminderTimes] = useState<string[]>([]);
  const [newTime, setNewTime] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertMedication>({
    resolver: zodResolver(insertMedicationSchema),
    defaultValues: {
      name: "",
      dosage: "",
      quantity: 1,
      frequency: "once_daily",
      reminderTimes: [],
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertMedication) => {
      const response = await apiRequest("POST", "/api/medications", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/medications"] });
      toast({
        title: "Success",
        description: "Medication added successfully!",
      });
      onClose();
      form.reset();
      setReminderTimes([]);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add medication. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addReminderTime = () => {
    if (newTime && !reminderTimes.includes(newTime)) {
      const updatedTimes = [...reminderTimes, newTime].sort();
      setReminderTimes(updatedTimes);
      form.setValue("reminderTimes", updatedTimes);
      setNewTime("");
    }
  };

  const removeReminderTime = (timeToRemove: string) => {
    const updatedTimes = reminderTimes.filter(time => time !== timeToRemove);
    setReminderTimes(updatedTimes);
    form.setValue("reminderTimes", updatedTimes);
  };

  const onSubmit = (data: InsertMedication) => {
    createMutation.mutate({ ...data, reminderTimes });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end z-50" data-testid="modal-add-medication">
      <div className="bg-card rounded-t-3xl w-full max-w-md mx-auto p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold" data-testid="modal-title">Add New Medication</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            data-testid="button-close-modal"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medication Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Vitamin C"
                      {...field}
                      data-testid="input-medication-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="dosage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dosage</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="500mg"
                        {...field}
                        data-testid="input-dosage"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="1"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                        data-testid="input-quantity"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequency</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-frequency">
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="once_daily">Once daily</SelectItem>
                      <SelectItem value="twice_daily">Twice daily</SelectItem>
                      <SelectItem value="three_times_daily">Three times daily</SelectItem>
                      <SelectItem value="as_needed">As needed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <Label className="text-sm font-medium mb-2 block">Reminder Times</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {reminderTimes.map((time) => (
                  <span
                    key={time}
                    className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm flex items-center"
                    data-testid={`reminder-time-${time}`}
                  >
                    {time}
                    <button
                      type="button"
                      onClick={() => removeReminderTime(time)}
                      className="ml-2 text-primary/60 hover:text-primary"
                      data-testid={`button-remove-time-${time}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="flex-1"
                  data-testid="input-reminder-time"
                />
                <Button
                  type="button"
                  onClick={addReminderTime}
                  variant="outline"
                  size="sm"
                  data-testid="button-add-time"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={onClose}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={createMutation.isPending}
                data-testid="button-add-medication"
              >
                {createMutation.isPending ? "Adding..." : "Add Medication"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
