import { Check, Clock, Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type Medication, type DoseLog } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

interface MedicationCardProps {
  medication: Medication;
  doseLogs?: DoseLog[];
  nextScheduledTime?: string;
  onMarkAsTaken?: (medicationId: string, scheduledTime?: string) => void;
}

export default function MedicationCard({ 
  medication, 
  doseLogs = [], 
  nextScheduledTime,
  onMarkAsTaken 
}: MedicationCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check if medication was taken today
  const today = new Date().toISOString().split('T')[0];
  const takenToday = doseLogs.some(log => {
    const logDate = new Date(log.takenAt).toISOString().split('T')[0];
    return logDate === today;
  });

  const markAsTakenMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/dose-logs", {
        medicationId: medication.id,
        scheduledTime: nextScheduledTime,
        wasOnTime: true,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dose-logs"] });
      toast({
        title: "Great job!",
        description: `${medication.name} marked as taken.`,
      });
      onMarkAsTaken?.(medication.id, nextScheduledTime);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark medication as taken.",
        variant: "destructive",
      });
    },
  });

  const handleMarkAsTaken = () => {
    markAsTakenMutation.mutate();
  };

  const getIconColor = () => {
    if (takenToday) return "text-success bg-success/10";
    if (nextScheduledTime) return "text-primary bg-primary/10";
    return "text-muted-foreground bg-muted/10";
  };

  const getStatusText = () => {
    if (takenToday) {
      const lastLog = doseLogs
        .filter(log => new Date(log.takenAt).toISOString().split('T')[0] === today)
        .sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime())[0];
      
      if (lastLog) {
        const takenTime = new Date(lastLog.takenAt).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
        return { text: `Taken at ${takenTime}`, color: "text-success" };
      }
    }
    
    if (nextScheduledTime) {
      return { text: `Scheduled for ${nextScheduledTime}`, color: "text-primary" };
    }
    
    return { text: "As needed", color: "text-muted-foreground" };
  };

  const status = getStatusText();

  return (
    <div className="medication-card bg-card rounded-xl p-4 border border-border" data-testid={`medication-card-${medication.id}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getIconColor()}`}>
            <i className="fas fa-pills"></i>
          </div>
          <div>
            <h4 className="font-medium text-sm" data-testid={`medication-name-${medication.id}`}>
              {medication.name}
            </h4>
            <p className="text-xs text-muted-foreground" data-testid={`medication-dosage-${medication.id}`}>
              {medication.dosage} • {medication.quantity} {medication.quantity === 1 ? 'tablet' : 'tablets'}
            </p>
            <p className={`text-xs font-medium mt-1 ${status.color}`} data-testid={`medication-status-${medication.id}`}>
              {takenToday ? (
                <><Check className="inline h-3 w-3 mr-1" />{status.text}</>
              ) : (
                <><Clock className="inline h-3 w-3 mr-1" />{status.text}</>
              )}
            </p>
          </div>
        </div>
        
        {takenToday ? (
          <div className="w-6 h-6 bg-success rounded-full flex items-center justify-center" data-testid={`status-taken-${medication.id}`}>
            <Check className="h-3 w-3 text-white" />
          </div>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            onClick={handleMarkAsTaken}
            disabled={markAsTakenMutation.isPending}
            className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center hover:bg-primary/20 transition-colors p-0"
            data-testid={`button-mark-taken-${medication.id}`}
          >
            <Plus className="h-3 w-3 text-primary" />
          </Button>
        )}
      </div>
    </div>
  );
}
