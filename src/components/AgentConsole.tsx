import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Play, Zap } from "lucide-react";
import { useAgentGateway, AgentType } from "@/hooks/useAgentGateway";
import { ScrollArea } from "@/components/ui/scroll-area";

// Agent registry matching the gateway
const AGENT_REGISTRY: Record<string, { capabilities: string[]; description: string }> = {
  orchestrator: {
    capabilities: ["plan_next_steps", "route_to_agent", "route_intent", "run_workflow", "execute_step", "execute_workflow_step", "explain", "get_system_status"],
    description: "System coordinator & workflow executor",
  },
  finance: {
    capabilities: ["build_scenario", "compare_scenarios", "generate_report", "generate_proforma_table", "generate_investor_narrative", "run_monte_carlo", "update_driver"],
    description: "Financial modeling & reporting",
  },
  model_builder: {
    capabilities: ["chat", "generate_blueprint", "validate_config"],
    description: "Business model definition",
  },
  business_builder: {
    capabilities: ["chat", "start_session", "update_field"],
    description: "Chat-driven business config",
  },
  profile: {
    capabilities: ["get_profile", "update_profile", "stage_draft"],
    description: "Network profile management",
  },
};

interface QuickAction {
  label: string;
  agent: string;
  capability: string;
  payload: Record<string, unknown>;
  description: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: "Plan Next Steps",
    agent: "orchestrator",
    capability: "plan_next_steps",
    payload: {},
    description: "Get recommended next actions",
  },
  {
    label: "Execute: generate_report",
    agent: "orchestrator",
    capability: "execute_step",
    payload: {
      target_agent: "finance",
      target_capability: "generate_report",
      step_params: { report_type: "executive_summary" },
    },
    description: "Orchestrator → Finance generate_report",
  },
  {
    label: "Execute: build_scenario",
    agent: "orchestrator",
    capability: "execute_step",
    payload: {
      target_agent: "finance",
      target_capability: "build_scenario",
      step_params: { scenario_name: "Test Scenario" },
    },
    description: "Orchestrator → Finance build_scenario",
  },
  {
    label: "Execute: generate_proforma_table",
    agent: "orchestrator",
    capability: "execute_step",
    payload: {
      target_agent: "finance",
      target_capability: "generate_proforma_table",
      step_params: { months: 12 },
    },
    description: "Orchestrator → Finance proforma table",
  },
  {
    label: "Direct Finance (should fail)",
    agent: "finance",
    capability: "build_scenario",
    payload: { scenario_name: "Direct Test" },
    description: "Test gating - should return requires_orchestrator",
  },
];

const AgentConsole = () => {
  const [selectedAgent, setSelectedAgent] = useState<string>("orchestrator");
  const [selectedCapability, setSelectedCapability] = useState<string>("plan_next_steps");
  const [payloadJson, setPayloadJson] = useState<string>("{}");
  const [response, setResponse] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);

  const { invoke, isLoading } = useAgentGateway();

  const handleRun = useCallback(async () => {
    setError(null);
    setResponse(null);

    let parsedPayload: Record<string, unknown> = {};
    try {
      parsedPayload = JSON.parse(payloadJson);
    } catch (e) {
      setError("Invalid JSON payload");
      return;
    }

    try {
      const result = await invoke({
        agent: selectedAgent as AgentType,
        capability: selectedCapability,
        ...parsedPayload,
      });
      setResponse(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    }
  }, [selectedAgent, selectedCapability, payloadJson, invoke]);

  const handleQuickAction = useCallback(async (action: QuickAction) => {
    setSelectedAgent(action.agent);
    setSelectedCapability(action.capability);
    setPayloadJson(JSON.stringify(action.payload, null, 2));
    setError(null);
    setResponse(null);

    try {
      const result = await invoke({
        agent: action.agent as AgentType,
        capability: action.capability,
        ...action.payload,
      });
      setResponse(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    }
  }, [invoke]);

  const capabilities = AGENT_REGISTRY[selectedAgent]?.capabilities || [];

  return (
    <Card className="border-dashed border-2 border-orange-500/50 bg-orange-500/5">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Zap className="h-5 w-5 text-orange-500" />
          Agent Console
          <Badge variant="outline" className="ml-2 text-xs">DEV</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Actions */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Quick Actions</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_ACTIONS.map((action) => (
              <Button
                key={action.label}
                size="sm"
                variant="outline"
                onClick={() => handleQuickAction(action)}
                disabled={isLoading}
                className="text-xs"
                title={action.description}
              >
                {action.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Agent & Capability Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Agent</label>
            <Select value={selectedAgent} onValueChange={(v) => {
              setSelectedAgent(v);
              setSelectedCapability(AGENT_REGISTRY[v]?.capabilities[0] || "");
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(AGENT_REGISTRY).map(([key, val]) => (
                  <SelectItem key={key} value={key}>
                    {key} - {val.description}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Capability</label>
            <Select value={selectedCapability} onValueChange={setSelectedCapability}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {capabilities.map((cap) => (
                  <SelectItem key={cap} value={cap}>
                    {cap}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Payload */}
        <div className="space-y-2">
          <label className="text-sm font-medium">JSON Payload</label>
          <Textarea
            value={payloadJson}
            onChange={(e) => setPayloadJson(e.target.value)}
            placeholder='{"key": "value"}'
            className="font-mono text-sm min-h-[100px]"
          />
        </div>

        {/* Run Button */}
        <Button onClick={handleRun} disabled={isLoading} className="w-full">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Running...
            </>
          ) : (
            <>
              <Play className="mr-2 h-4 w-4" />
              Run invoke({selectedAgent}, {selectedCapability})
            </>
          )}
        </Button>

        {/* Error */}
        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg">
            <p className="text-sm text-destructive font-medium">Error</p>
            <p className="text-sm text-destructive/80 mt-1">{error}</p>
          </div>
        )}

        {/* Response */}
        {response && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Response</p>
            <ScrollArea className="h-[300px] w-full rounded-lg border bg-muted/50 p-3">
              <pre className="text-xs font-mono whitespace-pre-wrap break-all">
                {JSON.stringify(response, null, 2)}
              </pre>
            </ScrollArea>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AgentConsole;
