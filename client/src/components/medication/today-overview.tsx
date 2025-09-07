import { useQuery } from "@tanstack/react-query";
import { type Medication, type DoseLog } from "@shared/schema";

export default function TodayOverview() {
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

  // Calculate progress
  const totalMedications = medications.length;
  const takenMedications = medications.filter(med => 
    todayLogs.some(log => log.medicationId === med.id)
  ).length;
  
  const completionPercentage = totalMedications > 0 ? Math.round((takenMedications / totalMedications) * 100) : 0;
  const remainingCount = totalMedications - takenMedications;
  
  // Calculate progress ring offset (circumference = 2 * π * 28 = ~175.93)
  const circumference = 175.93;
  const progressOffset = circumference - (completionPercentage / 100) * circumference;

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  return (
    <section className="p-4">
      <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl p-6 text-white mb-6" data-testid="today-overview">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold mb-1">Today's Progress</h2>
            <p className="text-sm opacity-90" data-testid="current-date">{currentDate}</p>
          </div>
          <div className="relative w-16 h-16">
            <svg className="progress-ring w-16 h-16" viewBox="0 0 64 64">
              <circle 
                cx="32" 
                cy="32" 
                r="28" 
                stroke="rgba(255,255,255,0.2)" 
                strokeWidth="4" 
                fill="none"
              />
              <circle 
                cx="32" 
                cy="32" 
                r="28" 
                stroke="white" 
                strokeWidth="4" 
                fill="none" 
                strokeDasharray={circumference}
                strokeDashoffset={progressOffset}
                data-testid="progress-circle"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-semibold" data-testid="completion-percentage">
                {completionPercentage}%
              </span>
            </div>
          </div>
        </div>
        <div className="flex space-x-4 text-sm">
          <div className="flex items-center">
            <i className="fas fa-check-circle mr-2"></i>
            <span data-testid="completed-count">{takenMedications}</span> taken
          </div>
          <div className="flex items-center">
            <i className="fas fa-clock mr-2"></i>
            <span data-testid="remaining-count">{remainingCount}</span> remaining
          </div>
        </div>
      </div>
    </section>
  );
}
