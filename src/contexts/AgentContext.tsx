import React, { createContext, useContext, useState, useCallback } from 'react';

export type AgentType = 'mentor_iv' | 'iv_translator' | 'claire' | 'alexandra' | 'anna' | 'emra' | 'phaedra' | 'reanne' | 'julia' | 'sheryl' | 'melinda' | 'oprah' | 'warren' | 'sara' | null;

interface AgentContextType {
  selectedAgent: AgentType;
  selectAgent: (agent: AgentType) => void;
  clearAgent: () => void;
}

const AgentContext = createContext<AgentContextType | undefined>(undefined);

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const [selectedAgent, setSelectedAgent] = useState<AgentType>(null);

  const selectAgent = useCallback((agent: AgentType) => {
    setSelectedAgent(agent);
  }, []);

  const clearAgent = useCallback(() => {
    setSelectedAgent(null);
  }, []);

  return (
    <AgentContext.Provider value={{ selectedAgent, selectAgent, clearAgent }}>
      {children}
    </AgentContext.Provider>
  );
}

export function useAgentContext() {
  const context = useContext(AgentContext);
  if (context === undefined) {
    throw new Error('useAgentContext must be used within an AgentProvider');
  }
  return context;
}
