import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Clock } from "lucide-react";
import { type Medication } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import AppHeader from "@/components/layout/app-header";
import AddMedicationModal from "@/components/medication/add-medication-modal";
import { Button } from "@/components/ui/button";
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

export default function Medications() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [medicationToDelete, setMedicationToDelete] = useState<Medication | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: medications = [], isLoading } = useQuery<Medication[]>({
    queryKey: ["/api/medications"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/medications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/medications"] });
      toast({
        title: "Success",
        description: "Medication deleted successfully.",
      });
      setDeleteDialogOpen(false);
      setMedicationToDelete(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete medication.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteClick = (medication: Medication) => {
    setMedicationToDelete(medication);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (medicationToDelete) {
      deleteMutation.mutate(medicationToDelete.id);
    }
  };

  const formatFrequency = (frequency: string) => {
    switch (frequency) {
      case "once_daily": return "Once daily";
      case "twice_daily": return "Twice daily";
      case "three_times_daily": return "Three times daily";
      case "as_needed": return "As needed";
      default: return frequency;
    }
  };

  const formatReminderTimes = (times: string[]) => {
    if (times.length === 0) return "No reminders set";
    return times.map(time => {
      const [hour, minute] = time.split(':').map(Number);
      const date = new Date();
      date.setHours(hour, minute);
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    }).join(", ");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <AppHeader title="Medications" subtitle="Manage your medication schedule" />
        <div className="max-w-md mx-auto p-4">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-xl p-4 border border-border animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-muted rounded-xl"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader title="Medications" subtitle="Manage your medication schedule" />
      
      <main className="max-w-md mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">All Medications</h2>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid="button-add-medication"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New
          </Button>
        </div>

        {medications.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">No medications yet</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Start by adding your first medication to track your health journey.
            </p>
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
          <div className="space-y-4">
            {medications.map((medication) => (
              <div
                key={medication.id}
                className="bg-card rounded-xl p-4 border border-border"
                data-testid={`medication-item-${medication.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                      <i className="fas fa-pills text-primary text-lg"></i>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base" data-testid={`medication-name-${medication.id}`}>
                        {medication.name}
                      </h3>
                      <p className="text-sm text-muted-foreground" data-testid={`medication-dosage-${medication.id}`}>
                        {medication.dosage} • {medication.quantity} {medication.quantity === 1 ? 'tablet' : 'tablets'}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-2"
                      data-testid={`button-edit-${medication.id}`}
                    >
                      <Edit className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-2"
                      onClick={() => handleDeleteClick(medication)}
                      data-testid={`button-delete-${medication.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Frequency:</span>
                    <span data-testid={`medication-frequency-${medication.id}`}>
                      {formatFrequency(medication.frequency)}
                    </span>
                  </div>
                  <div className="flex items-start justify-between">
                    <span className="text-muted-foreground">Reminders:</span>
                    <div className="text-right flex-1 ml-4">
                      <div className="flex items-center justify-end">
                        <Clock className="h-3 w-3 mr-1" />
                        <span className="text-xs" data-testid={`medication-reminders-${medication.id}`}>
                          {formatReminderTimes(medication.reminderTimes)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <AddMedicationModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Medication</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{medicationToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
