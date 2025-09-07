import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { type Medication, type DoseLog } from "@shared/schema";
import AppHeader from "@/components/layout/app-header";
import TodayOverview from "@/components/medication/today-overview";
import NextMedication from "@/components/medication/next-medication";
import MedicationCard from "@/components/medication/medication-card";
import QuickStats from "@/components/medication/quick-stats";
import AddMedicationModal from "@/components/medication/add-medication-modal";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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

  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader />
      
      <main className="max-w-md mx-auto">
        <TodayOverview />
        <NextMedication />
        
        {/* Today's Medications */}
        <section className="px-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Today's Schedule
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-primary font-medium hover:bg-primary/10"
              data-testid="button-view-all"
            >
              View All
            </Button>
          </div>
          
          <div className="space-y-3">
            {medications.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground text-sm mb-4">No medications added yet</p>
                <Button
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-add-first-medication"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Medication
                </Button>
              </div>
            ) : (
              medications.map((medication) => (
                <MedicationCard
                  key={medication.id}
                  medication={medication}
                  doseLogs={todayLogs.filter(log => log.medicationId === medication.id)}
                  nextScheduledTime={medication.reminderTimes[0]}
                />
              ))
            )}
          </div>
        </section>

        <QuickStats />
      </main>

      {/* Floating Action Button */}
      <Button
        onClick={() => setIsAddModalOpen(true)}
        className="fab fixed bottom-24 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-all duration-200 z-30 p-0"
        data-testid="button-add-medication"
      >
        <Plus className="h-6 w-6" />
      </Button>

      <AddMedicationModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
      />
    </div>
  );
}
