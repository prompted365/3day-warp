/**
 * FirelinePage - The SuperAdmin Orchestration Command Center
 * Features: UX Agent Chat, Fireline Board with 40-step phases, Live Task Feed
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Activity, Zap } from 'lucide-react'
import { FirelineBoard } from '@/components/FirelineBoard'
import { UXAgentChat } from '@/components/UXAgentChat'
import type { Task } from '@/types/domain'

// Mock tasks for demonstration
const MOCK_TASKS: Task[] = [
  {
    id: 'task-1',
    agencyId: 'agency-1',
    phaseId: 'phase-1',
    stepIndex: 2,
    title: 'Mint Requesty Key for Agency XYZ',
    description: 'Generate and configure API key for new agency',
    status: 'INCOMING',
    assignedAgents: ['agent-ux', 'agent-ops'],
    clientName: 'Acme AI Solutions',
    priority: 'HIGH',
    hitlRequired: true,
    hitlStatus: 'PENDING',
    createdAt: new Date(Date.now() - 1000 * 60 * 15),
    updatedAt: new Date(),
    metadata: {},
  },
  {
    id: 'task-2',
    agencyId: 'agency-2',
    phaseId: 'phase-1',
    stepIndex: 2,
    title: 'Configure MCP Server',
    description: 'Setup MCP integration for client operations',
    status: 'IN_PROGRESS',
    assignedAgents: ['agent-tech'],
    clientName: 'TechCorp Agency',
    priority: 'MEDIUM',
    hitlRequired: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
    updatedAt: new Date(),
    metadata: {},
  },
  {
    id: 'task-3',
    agencyId: 'agency-1',
    phaseId: 'phase-3',
    stepIndex: 8,
    title: 'Generate Blueprint for Local Plumber',
    description: 'Analyze website and create AI receptionist config',
    status: 'IN_PROGRESS',
    assignedAgents: ['agent-blueprint'],
    clientName: "Mike's Plumbing",
    priority: 'URGENT',
    hitlRequired: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 5),
    updatedAt: new Date(),
    metadata: {},
  },
]

export function FirelinePage() {
  const [tasks] = useState<Task[]>(MOCK_TASKS)

  const handleTaskApprove = (taskId: string) => {
    console.log('Approving task:', taskId)
    // TODO: Implement approval logic
  }

  const handleCommand = (command: string, args: Record<string, unknown>) => {
    console.log('Command executed:', command, args)
    // TODO: Implement command execution
  }

  return (
    <div className="min-h-screen p-6 grid-background">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center neon-border">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-mono font-bold">FIRELINE</h1>
              <p className="text-sm text-muted-foreground font-mono">
                AI Agency Orchestration • SuperAdmin Console
              </p>
            </div>
          </div>

          {/* System Status */}
          <div className="glass px-4 py-3 rounded-lg neon-border flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success status-online animate-pulse" />
              <span className="text-xs font-mono text-success">ORCHESTRATOR ACTIVE</span>
            </div>
            <div className="text-xs font-mono">
              <span className="text-muted-foreground">Load:</span>{' '}
              <span className="text-primary">45%</span>
            </div>
            <div className="text-xs font-mono">
              <span className="text-muted-foreground">Tasks:</span>{' '}
              <span className="text-primary">{tasks.length}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Layout: 2-Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Fireline Board (2/3 width) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          <FirelineBoard
            phases={[]}
            tasks={tasks}
            onTaskApprove={handleTaskApprove}
          />
        </motion.div>

        {/* Right Column: UX Agent Chat (1/3 width) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1 h-[calc(100vh-200px)] sticky top-24"
        >
          <UXAgentChat onCommand={handleCommand} className="h-full" />
        </motion.div>
      </div>

      {/* Quick Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6"
      >
        <div className="glass p-4 rounded-lg neon-border-purple">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-5 h-5 text-purple-400" />
            <h3 className="font-mono font-semibold text-sm">Active Agencies</h3>
          </div>
          <p className="text-3xl font-mono font-bold">12</p>
          <p className="text-xs text-muted-foreground font-mono mt-1">+3 this week</p>
        </div>

        <div className="glass p-4 rounded-lg neon-border">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-5 h-5 text-primary" />
            <h3 className="font-mono font-semibold text-sm">Tasks Completed</h3>
          </div>
          <p className="text-3xl font-mono font-bold">847</p>
          <p className="text-xs text-muted-foreground font-mono mt-1">98.2% success rate</p>
        </div>

        <div className="glass p-4 rounded-lg neon-border-gold">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-5 h-5 text-warning" />
            <h3 className="font-mono font-semibold text-sm">HITL Approvals</h3>
          </div>
          <p className="text-3xl font-mono font-bold">24</p>
          <p className="text-xs text-muted-foreground font-mono mt-1">3 pending review</p>
        </div>
      </motion.div>
    </div>
  )
}
