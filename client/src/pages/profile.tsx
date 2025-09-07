import { User, Bell, Settings, HelpCircle, Heart, Target } from "lucide-react";
import AppHeader from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Profile() {
  return (
    <div className="min-h-screen bg-background pb-20">
      <AppHeader title="Profile" subtitle="Manage your health journey" />
      
      <main className="max-w-md mx-auto p-4">
        {/* User Info */}
        <section className="mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold" data-testid="user-name">Language Learner</h2>
                  <p className="text-sm text-muted-foreground" data-testid="user-status">
                    Staying healthy while learning!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Health Goals */}
        <section className="mb-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
            Health Goals
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="pt-4 text-center">
                <Target className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="text-2xl font-bold text-primary" data-testid="goal-adherence">95%</p>
                <p className="text-xs text-muted-foreground">Target Adherence</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-4 text-center">
                <Heart className="h-6 w-6 text-success mx-auto mb-2" />
                <p className="text-2xl font-bold text-success" data-testid="goal-streak">30</p>
                <p className="text-xs text-muted-foreground">Day Goal</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Settings */}
        <section className="mb-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
            Settings
          </h3>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                <Button
                  variant="ghost"
                  className="w-full justify-start p-4 h-auto hover:bg-muted/50"
                  data-testid="button-notifications"
                >
                  <Bell className="h-5 w-5 mr-3 text-muted-foreground" />
                  <div className="text-left">
                    <p className="font-medium">Notifications</p>
                    <p className="text-sm text-muted-foreground">Manage reminder settings</p>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start p-4 h-auto hover:bg-muted/50"
                  data-testid="button-general-settings"
                >
                  <Settings className="h-5 w-5 mr-3 text-muted-foreground" />
                  <div className="text-left">
                    <p className="font-medium">General Settings</p>
                    <p className="text-sm text-muted-foreground">App preferences and more</p>
                  </div>
                </Button>
                
                <Button
                  variant="ghost"
                  className="w-full justify-start p-4 h-auto hover:bg-muted/50"
                  data-testid="button-help"
                >
                  <HelpCircle className="h-5 w-5 mr-3 text-muted-foreground" />
                  <div className="text-left">
                    <p className="font-medium">Help & Support</p>
                    <p className="text-sm text-muted-foreground">Get help and send feedback</p>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* App Info */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle className="text-center text-lg">MedTracker</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-pills text-primary-foreground text-lg"></i>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                Your companion for healthy learning
              </p>
              <p className="text-xs text-muted-foreground" data-testid="app-version">
                Version 1.0.0
              </p>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
