import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Clock } from "lucide-react";
import { type Medication, type DoseLog } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

export default function NextMedication() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: medications = [] } = useQuery<Medication[]>({
    queryKey: ["/api/medications"],
  });

  const today = new Date().toISOString().split('T')[0];
  const { data: todayLogs = [] } = useQuery<DoseLog[]>({
    queryKey: ["/api/dose-logs", { date: today }],
    queryFn: async () => {
      const response = await fetch(`/api/dose-logs?date=${today}`);
      return response.json();
    },
  });

  const markAsTakenMutation = useMutation({
    mutationFn: async (data: { medicationId: string; scheduledTime?: string }) => {
      const response = await apiRequest("POST", "/api/dose-logs", {
        medicationId: data.medicationId,
        scheduledTime: data.scheduledTime,
        wasOnTime: true,
      });
      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/dose-logs"] });
      const medication = medications.find(m => m.id === variables.medicationId);
      toast({
        title: "Great job!",
        description: `${medication?.name} marked as taken.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark medication as taken.",
        variant: "destructive",
      });
    },
  });

  // Find next medication that hasn't been taken today
  const getNextMedication = () => {
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    const currentTimeStr = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

    for (const medication of medications) {
      // Check if already taken today
      const takenToday = todayLogs.some(log => log.medicationId === medication.id);
      if (takenToday) continue;

      // Find next reminder time
      const upcomingTimes = medication.reminderTimes
        .filter(time => time >= currentTimeStr)
        .sort();

      if (upcomingTimes.length > 0) {
        return {
          medication,
          nextTime: upcomingTimes[0],
          timeUntil: calculateTimeUntil(upcomingTimes[0]),
        };
      }
    }

    return null;
  };

  const calculateTimeUntil = (targetTime: string) => {
    const [targetHour, targetMinute] = targetTime.split(':').map(Number);
    const now = new Date();
    const target = new Date();
    target.setHours(targetHour, targetMinute, 0, 0);

    if (target <= now) {
      target.setDate(target.getDate() + 1);
    }

    const diff = target.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `in ${hours}h ${minutes}m`;
    }
    return `in ${minutes}m`;
  };

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const nextMed = getNextMedication();

  if (!nextMed) {
    return (
      <section className="px-4 mb-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">Up Next</h3>
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="text-center py-4">
            <Check className="h-8 w-8 text-success mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">All medications taken for today!</p>
          </div>
        </div>
      </section>
    );
  }

  const handleMarkAsTaken = () => {
    markAsTakenMutation.mutate({
      medicationId: nextMed.medication.id,
      scheduledTime: nextMed.nextTime,
    });
  };

  const handleSnooze = () => {
    toast({
      title: "Snoozed",
      description: "Reminder snoozed for 15 minutes.",
    });
  };

  return (
    <section className="px-4 mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">Up Next</h3>
      <div className="bg-card rounded-xl p-4 border border-warning/20 bg-gradient-to-r from-warning/5 to-warning/10" data-testid="next-medication">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center">
              <i className="fas fa-capsules text-warning text-lg"></i>
            </div>
            <div>
              <h4 className="font-semibold" data-testid="next-medication-name">{nextMed.medication.name}</h4>
              <p className="text-sm text-muted-foreground" data-testid="next-medication-dosage">
                {nextMed.medication.dosage} • {nextMed.medication.quantity} {nextMed.medication.quantity === 1 ? 'tablet' : 'tablets'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-warning" data-testid="next-time">
              {formatTime(nextMed.nextTime)}
            </p>
            <p className="text-xs text-muted-foreground" data-testid="time-until">
              {nextMed.timeUntil}
            </p>
          </div>
        </div>
        <div className="flex space-x-2 mt-4">
          <Button
            onClick={handleMarkAsTaken}
            disabled={markAsTakenMutation.isPending}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid="button-mark-as-taken"
          >
            <Check className="h-4 w-4 mr-2" />
            {markAsTakenMutation.isPending ? "Marking..." : "Mark as Taken"}
          </Button>
          <Button
            variant="outline"
            onClick={handleSnooze}
            className="px-4"
            data-testid="button-snooze"
          >
            <Clock className="h-4 w-4 mr-1" />
            Snooze
          </Button>
        </div>
      </div>
    </section>
  );
}
