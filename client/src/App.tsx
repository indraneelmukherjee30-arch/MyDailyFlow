import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AlarmModal } from "@/components/alarm-modal";
import { useAlarmSystem } from "@/hooks/use-alarm-system";
import Dashboard from "@/pages/dashboard";
import WeeklyView from "@/pages/weekly-view";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/weekly" component={WeeklyView} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  const { 
    currentAlarm, 
    showAlarmModal, 
    dismissAlarm, 
    snoozeAlarm,
    setShowAlarmModal 
  } = useAlarmSystem();

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between h-16 px-4 border-b border-border">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-hidden">
            <Router />
          </main>
        </div>
      </div>

      {/* Global Alarm Modal */}
      <AlarmModal
        open={showAlarmModal}
        onOpenChange={setShowAlarmModal}
        item={currentAlarm}
        onDismiss={dismissAlarm}
        onSnooze={snoozeAlarm}
      />
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
