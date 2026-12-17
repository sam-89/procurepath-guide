import { useNavigate } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSessions } from "@/features/sessions/store";
import { useUi } from "@/features/sessions/ui-store";
import { scenarioList, startScenario, type DemoScenarioId } from "./scenarios";

export const DEMO_SHORTCUT_LABEL = "Alt + Shift + D";

/** Presenter controls, available from the app header or Alt + Shift + D. */
export function DemoPanel() {
  const open = useUi((state) => state.demoPanelOpen);
  const setOpen = useUi((state) => state.setDemoPanelOpen);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey && event.shiftKey && event.code === "KeyD") {
        event.preventDefault();
        setOpen(!useUi.getState().demoPanelOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  const run = (id: DemoScenarioId) => {
    const sessionId = startScenario(id);
    setOpen(false);
    void navigate({ to: "/c/$sessionId", params: { sessionId } });
  };

  const reset = async () => {
    try {
      await api.resetDemo();
    } catch {
      // The local reset below is what the demo relies on.
    }
    useSessions.getState().resetAll();
    useUi.getState().openSource(null);
    setOpen(false);
    await navigate({ to: "/assistant" });
    toast("Demo data reset");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="text-left">
          <DialogTitle>Demo controls</DialogTitle>
          <DialogDescription>
            Each scenario opens a simulated conversation using sample data stored in this browser.
            No backend or live business systems are connected. Toggle this panel with{" "}
            <kbd className="font-sans font-medium">{DEMO_SHORTCUT_LABEL}</kbd>.
          </DialogDescription>
        </DialogHeader>
        <ol className="flex flex-col gap-1.5">
          {scenarioList.map((scenario, index) => (
            <li key={scenario.id}>
              <button
                type="button"
                onClick={() => run(scenario.id)}
                className="flex w-full cursor-pointer items-start gap-3 rounded-md border bg-card px-3 py-2.5 text-left transition-colors hover:bg-accent"
              >
                <span className="mt-0.5 w-4 shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{scenario.label}</span>
                  <span className="block text-[13px] text-muted-foreground">
                    {scenario.description}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="max-w-64 text-xs text-muted-foreground">
            Magenta accent is a placeholder theme. Brand usage needs confirmation before any
            customer-facing demo.
          </p>
          <Button type="button" variant="outline" onClick={() => void reset()}>
            <RotateCcw aria-hidden="true" />
            Reset demo data
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
