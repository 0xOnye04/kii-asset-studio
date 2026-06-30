import { RwaClient } from './client';

export enum AgentRole {
  Agent = "agent",
}

export interface IsAgentResponse {
  is_agent: boolean;
  role: AgentRole;
}

export class AgentRolesModule {
  constructor(
    private rwaClient: RwaClient,
    private agentRolesAddress: string,
  ) {}
}
