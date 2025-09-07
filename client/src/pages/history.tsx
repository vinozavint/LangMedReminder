import { useQuery } from "@tanstack/react-query";
import { Calendar, TrendingUp, Clock, Check } from "lucide-react";
import { type Medication, type DoseLog } from "@shared/schema";
import AppHeader from "@/components/layout/app-header";

export default function History() {
  const { data: medications = [] } = useQuery<Medication[]>({
    queryKey: ["/api/medications"],
  });

  // Get dose logs for the past 30 days
  const getDateRange = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    return {
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    };
  };

  const { startDate, endDate } = getDateRange();
  const { data: doseLogs = [], isLoading } = useQuery<DoseLog[]>({
    queryKey: ["/api/dose-logs", { startDate, endDate }],
    queryFn: async () => {
      const response = await fetch(`/api/dose-logs?startDate=${startDate}&endDate=${endDate}`);
      return response.json();
    },
  });

  // Group logs by date
  const groupLogsByDate = () => {
    const grouped: Record<string, DoseLog[]> = {};
    doseLogs.forEach(log => {
      const date = new Date(log.takenAt).toISOString().split('T')[0];
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(log);
    });
    return grouped;
  };

  const groupedLogs = groupLogsByDate();
  const dates = Object.keys(groupedLogs).sort().reverse();

  // Calculate statistics
  const calculateStats = () => {
    const totalDays = 30;
    const totalExpectedDoses = medications.length * totalDays;
    const actualDoses = doseLogs.length;
    const averageAdherence = totalExpectedDoses > 0 ? Math.round((actualDoses / totalExpectedDoses) * 100) : 0;

    // Calculate streak
    let currentStreak = 0;
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      
      const dayLogs = doseLogs.filter(log => {
        const logDate = new Date(log.takenAt).toISOString().split('T')[0];
        return logDate === dateStr;
      });

      const allMedicationsTaken = medications.length > 0 && medications.every(med =>
        dayLogs.some(log => log.medicationId === med.id)
      );

      if (allMedicationsTaken) {
        currentStreak++;
      } else {
        break;
      }
    }

    return { averageAdherence, currentStreak, totalDoses: actualDoses };
  };

  const stats = calculateStats();

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (dateStr === today.toISOString().split('T')[0]) {
      return "Today";
    } else if (dateStr === yesterday.toISOString().split('T')[0]) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getMedicationName = (medicationId: string) => {
    const medication = medications.find(m => m.id === medicationId);
    return medication?.name || "Unknown Medication";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <AppHeader title="History" subtitle="Track your medication journey" />
        <div className="max-w-md mx-auto p-4">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-xl p-4 border border-border animate-pulse">
                <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader title="History" subtitle="Track your medication journey" />
      
      <main className="max-w-md mx-auto p-4">
        {/* Stats Overview */}
        <section className="mb-6">
          <h2 className="text-lg font-semibold mb-4">30-Day Overview</h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card rounded-xl p-4 border border-border text-center" data-testid="adherence-stat">
              <TrendingUp className="h-5 w-5 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-primary" data-testid="adherence-percentage">
                {stats.averageAdherence}%
              </p>
              <p className="text-xs text-muted-foreground">Adherence</p>
            </div>
            
            <div className="bg-card rounded-xl p-4 border border-border text-center" data-testid="streak-stat">
              <Calendar className="h-5 w-5 text-warning mx-auto mb-2" />
              <p className="text-2xl font-bold text-warning" data-testid="streak-count">
                {stats.currentStreak}
              </p>
              <p className="text-xs text-muted-foreground">Day streak</p>
            </div>
            
            <div className="bg-card rounded-xl p-4 border border-border text-center" data-testid="total-doses-stat">
              <Check className="h-5 w-5 text-success mx-auto mb-2" />
              <p className="text-2xl font-bold text-success" data-testid="total-doses">
                {stats.totalDoses}
              </p>
              <p className="text-xs text-muted-foreground">Total doses</p>
            </div>
          </div>
        </section>

        {/* Daily History */}
        <section>
          <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wide">
            Recent Activity
          </h3>
          
          {dates.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No history yet</h3>
              <p className="text-muted-foreground text-sm">
                Start taking your medications to see your progress here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {dates.map((date) => {
                const dayLogs = groupedLogs[date];
                const medicationCount = new Set(dayLogs.map(log => log.medicationId)).size;
                
                return (
                  <div
                    key={date}
                    className="bg-card rounded-xl p-4 border border-border"
                    data-testid={`history-day-${date}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium" data-testid={`date-${date}`}>
                        {formatDate(date)}
                      </h4>
                      <div className="text-sm text-muted-foreground">
                        {medicationCount} medication{medicationCount !== 1 ? 's' : ''}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      {dayLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex items-center justify-between py-2 px-3 bg-success/5 rounded-lg"
                          data-testid={`dose-log-${log.id}`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-success rounded-full"></div>
                            <div>
                              <p className="text-sm font-medium" data-testid={`log-medication-${log.id}`}>
                                {getMedicationName(log.medicationId)}
                              </p>
                              {log.scheduledTime && (
                                <p className="text-xs text-muted-foreground">
                                  Scheduled for {log.scheduledTime}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-success font-medium" data-testid={`log-time-${log.id}`}>
                              {formatTime(log.takenAt)}
                            </p>
                            {log.wasOnTime && (
                              <p className="text-xs text-success">On time</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
