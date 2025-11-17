/**
 * Core domain types for the AI Agency Orchestration Platform
 * 2027-ready TypeScript with strict mode
 */

// ============================================================================
// User & Auth
// ============================================================================

export type UserRole = 'SUPER_ADMIN' | 'AGENCY_OWNER'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  agencyId?: string
  createdAt: Date
  lastLoginAt?: Date
}

// ============================================================================
// Agency & Tenant
// ============================================================================

export interface Agency {
  id: string
  name: string
  slug: string
  ownerId: string
  requestyKeyId?: string
  mcpServerId?: string
  promptProfileId?: string
  status: 'ACTIVE' | 'SUSPENDED' | 'TRIAL'
  createdAt: Date
  settings: AgencySettings
}

export interface AgencySettings {
  brandColor: string
  theme: 'forge' | 'mission'
  courseProgress: number // 0-40
  orchestratorEnabled: boolean
}

// ============================================================================
// Requesty Integration
// ============================================================================

export interface RequestyKey {
  id: string
  agencyId: string
  maskedKey: string // Only last 4 chars visible
  scopes: string[]
  status: 'ACTIVE' | 'REVOKED' | 'ROTATED'
  createdBy: string
  createdAt: Date
  lastUsedAt?: Date
}

export interface RequestyMintRequest {
  agencyId: string
  scopes: string[]
  notes?: string
}

// ============================================================================
// MCP Servers
// ============================================================================

export interface McpServer {
  id: string
  name: string
  baseUrl: string
  apiKeyRef?: string
  scopes: string[]
  healthEndpoint?: string
  capabilities: string[]
  status: 'CONNECTED' | 'ERROR' | 'PENDING'
  agencyId?: string // null = global, otherwise agency-specific
  createdAt: Date
  lastHealthCheck?: Date
}

// ============================================================================
// Agents & Orchestration
// ============================================================================

export type AgentType = 'UX_MEDIATOR' | 'ORCHESTRATOR' | 'TECHNICAL' | 'RELATIONS' | 'REVENUE' | 'INTELLIGENCE'

export interface Agent {
  id: string
  type: AgentType
  name: string
  status: 'IDLE' | 'ACTIVE' | 'BUSY' | 'ERROR'
  currentTaskId?: string
  lastActive?: Date
}

export interface OrchestratorInstance {
  id: string
  agencyId: string
  status: 'RUNNING' | 'PAUSED' | 'ERROR'
  uptime: number
  tasksProcessed: number
  currentLoad: number // 0-100
  agents: Agent[]
}

// ============================================================================
// Tasks & Jobs
// ============================================================================

export type TaskStatus = 'INCOMING' | 'IN_PROGRESS' | 'WAITING' | 'COMPLETE' | 'ERROR'

export interface Task {
  id: string
  agencyId: string
  phaseId: string
  stepIndex: number
  title: string
  description: string
  status: TaskStatus
  assignedAgents: string[] // agent IDs
  clientName?: string
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  hitlRequired: boolean
  hitlStatus?: 'PENDING' | 'APPROVED' | 'REJECTED'
  createdAt: Date
  updatedAt: Date
  completedAt?: Date
  metadata: Record<string, unknown>
}

export interface TaskEvent {
  type: 'task.created' | 'task.moved' | 'task.updated' | 'task.completed'
  taskId: string
  agencyId: string
  timestamp: Date
  data: Record<string, unknown>
}

// ============================================================================
// Phases & Course
// ============================================================================

export interface Phase {
  id: string
  name: string
  description: string
  order: number
  steps: CourseStep[]
  prerequisites?: string[] // phase IDs
}

export interface CourseStep {
  id: string
  phaseId: string
  index: number // 0-39 across all phases
  title: string
  description: string
  estimatedDuration: number // minutes
  completed: boolean
  hitlGate?: boolean
  capacity: number
  activeTasks: number
}

export interface CourseProgress {
  agencyId: string
  currentStep: number // 0-39
  completedSteps: number[]
  phases: PhaseProgress[]
  lastUpdated: Date
}

export interface PhaseProgress {
  phaseId: string
  status: 'LOCKED' | 'ACTIVE' | 'COMPLETE'
  stepsCompleted: number
  totalSteps: number
}

// ============================================================================
// HITL (Human-in-the-Loop)
// ============================================================================

export interface HitlCheckpoint {
  id: string
  taskId: string
  agencyId: string
  context: string
  diff?: TaskDiff
  riskAssessment: RiskAssessment
  recommendedAction: 'APPROVE' | 'REJECT' | 'MODIFY'
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  reviewedBy?: string
  reviewedAt?: Date
  notes?: string
}

export interface TaskDiff {
  before: Record<string, unknown>
  after: Record<string, unknown>
  changes: string[]
}

export interface RiskAssessment {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  factors: string[]
  confidence: number // 0-1
  estimatedCost?: number
}

export interface HitlRule {
  id: string
  agencyId?: string // null = global
  name: string
  description: string
  condition: JsonLogicCondition
  action: 'HOLD' | 'NOTIFY' | 'AUTO_APPROVE'
  priority: number
  enabled: boolean
  createdBy: string
  createdAt: Date
}

export interface JsonLogicCondition {
  operator: 'and' | 'or' | 'not' | 'eq' | 'gt' | 'lt' | 'in'
  operands: Array<JsonLogicCondition | unknown>
}

// ============================================================================
// Prompt Profiles
// ============================================================================

export interface PromptProfile {
  id: string
  agencyId: string
  name: string
  description: string
  prompts: Record<AgentType, string>
  version: string
  active: boolean
  createdAt: Date
}

// ============================================================================
// WebSocket Events
// ============================================================================

export type StreamEventType =
  | 'agent.reasoning.delta'
  | 'agent.reasoning.done'
  | 'task.created'
  | 'task.moved'
  | 'task.updated'
  | 'hitl.required'
  | 'hitl.approved'
  | 'hitl.rejected'
  | 'orchestrator.status'
  | 'key.minted'
  | 'mcp.connected'
  | 'mcp.error'

export interface StreamEvent<T = unknown> {
  type: StreamEventType
  channel: string
  agencyId?: string
  timestamp: Date
  data: T
}

export interface ReasoningEvent {
  agentType: AgentType
  agentId: string
  thought: string
  isPrivate: boolean
  toolCalls?: ToolCall[]
  timestamp: Date
}

export interface ToolCall {
  tool: string
  args: Record<string, unknown>
  result?: unknown
}

// ============================================================================
// Commands (slash commands for UX Agent)
// ============================================================================

export type SlashCommand =
  | '/mint-key'
  | '/onboard-agency'
  | '/configure-mcp'
  | '/create-hitl'
  | '/status'
  | '/route'
  | '/assign'
  | '/pause'
  | '/resume'
  | '/escalate'
  | '/help'

export interface CommandPayload {
  command: SlashCommand
  args: Record<string, unknown>
  userId: string
  timestamp: Date
}

export interface CommandResult {
  success: boolean
  message: string
  data?: unknown
  requiresHitl?: boolean
}

// ============================================================================
// Health & Monitoring
// ============================================================================

export interface PlatformHealth {
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN'
  websocket: {
    connected: boolean
    latency: number // ms
  }
  orchestrators: {
    active: number
    total: number
  }
  tasks: {
    queued: number
    inProgress: number
    errorRate: number // 0-1
  }
  agents: {
    active: number
    idle: number
    error: number
  }
  timestamp: Date
}

export interface AgentMetrics {
  agentId: string
  type: AgentType
  throughput: number // tasks/hour
  avgLatency: number // ms
  successRate: number // 0-1
  costPerTask: number // USD
  errorTypes: Record<string, number>
}
