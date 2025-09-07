import { useQuery } from "@tanstack/react-query";
import { Calendar, Flame } from "lucide-react";
import { type Medication, type DoseLog } from "@shared/schema";

export default function QuickStats() {
  const { data: medications = [] } = useQuery<Medication[]>({
    queryKey: ["/api/medications"],
  });

  // Get dose logs for the past week
  const getWeekRange = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 7);
    return {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    };
  };

  const { startDate, endDate } = getWeekRange();
  const { data: weekLogs = [] } = useQuery<DoseLog[]>({
    queryKey: ["/api/dose-logs", { startDate, endDate }],
    queryFn: async () => {
      const response = await fetch(`/api/dose-logs?startDate=${startDate}&endDate=${endDate}`);
      return response.json();
    },
  });

  // Calculate weekly adherence
  const calculateWeeklyAdherence = () => {
    if (medications.length === 0) return { percentage: 0, taken: 0, total: 0 };

    const daysInWeek = 7;
    const totalExpectedDoses = medications.length * daysInWeek;
    const actualDoses = weekLogs.length;

    const percentage = totalExpectedDoses > 0 ? Math.round((actualDoses / totalExpectedDoses) * 100) : 0;
    return { percentage, taken: actualDoses, total: totalExpectedDoses };
  };

  // Calculate current streak
  const calculateStreak = () => {
    if (medications.length === 0) return 0;

    let streak = 0;
    const today = new Date();

    for (let i = 0; i < 30; i++) { // Check last 30 days
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];

      const dayLogs = weekLogs.filter(log => {
        const logDate = new Date(log.takenAt).toISOString().split('T')[0];
        return logDate === dateStr;
      });

      // Check if all medications were taken that day
      const allMedicationsTaken = medications.every(med =>
        dayLogs.some(log => log.medicationId === med.id)
      );

      if (allMedicationsTaken) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  const adherence = calculateWeeklyAdherence();
  const streak = calculateStreak();

  return (
    <section className="px-4 mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wide">This Week</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card rounded-xl p-4 border border-border" data-testid="adherence-stat">
          <div className="flex items-center space-x-2 mb-2">
            <Calendar className="h-4 w-4 text-success" />
            <span className="text-xs font-medium text-muted-foreground">Adherence</span>
          </div>
          <p className="text-2xl font-bold text-success" data-testid="weekly-adherence">
            {adherence.percentage}%
          </p>
          <p className="text-xs text-muted-foreground" data-testid="adherence-detail">
            {adherence.taken} of {adherence.total} doses
          </p>
        </div>
        
        <div className="bg-card rounded-xl p-4 border border-border" data-testid="streak-stat">
          <div className="flex items-center space-x-2 mb-2">
            <Flame className="h-4 w-4 text-warning" />
            <span className="text-xs font-medium text-muted-foreground">Streak</span>
          </div>
          <p className="text-2xl font-bold text-warning" data-testid="current-streak">
            {streak}
          </p>
          <p className="text-xs text-muted-foreground">days in a row</p>
        </div>
      </div>
    </section>
  );
}
