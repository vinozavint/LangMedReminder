import { Settings } from "lucide-react";

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
}

export default function AppHeader({ 
  title = "MedTracker", 
  subtitle = "Stay healthy, keep learning!" 
}: AppHeaderProps) {
  return (
    <header className="bg-card border-b border-border sticky top-0 z-40">
      <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-pills text-primary-foreground text-sm"></i>
          </div>
          <div>
            <h1 className="text-lg font-semibold" data-testid="header-title">{title}</h1>
            <p className="text-xs text-muted-foreground" data-testid="header-subtitle">{subtitle}</p>
          </div>
        </div>
        <button 
          className="p-2 rounded-lg hover:bg-muted transition-colors" 
          data-testid="button-settings"
        >
          <Settings className="h-5 w-5 text-muted-foreground" />
        </button>
      </div>
    </header>
  );
}
