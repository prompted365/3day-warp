/**
 * FirelineBoard - The main SuperAdmin orchestration interface
 * Shows 40-step phases with collapsible groups and live task pipeline
 */

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronRight, Lock, CheckCircle2, Circle, AlertCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { TaskCard } from '@/components/TaskCard'
import type { Phase, Task } from '@/types/domain'
import { cn } from '@/lib/utils'

interface FirelineBoardProps {
  phases: Phase[]
  tasks: Task[]
  onTaskMove?: (taskId: string, toStepIndex: number) => void
  onTaskApprove?: (taskId: string) => void
  className?: string
}

// Mock 40-step framework grouped into phases
const MOCK_PHASES: Phase[] = [
  {
    id: 'phase-1',
    name: 'Foundation',
    description: 'Initial setup and configuration',
    order: 0,
    steps: [
      { id: 'step-0', phaseId: 'phase-1', index: 0, title: 'Platform Setup', description: 'Initialize platform', estimatedDuration: 30, completed: true, capacity: 5, activeTasks: 0 },
      { id: 'step-1', phaseId: 'phase-1', index: 1, title: 'Agency Creation', description: 'Create agency profile', estimatedDuration: 15, completed: true, capacity: 10, activeTasks: 0 },
      { id: 'step-2', phaseId: 'phase-1', index: 2, title: 'Requesty Key Mint', description: 'Generate API keys', estimatedDuration: 5, completed: false, capacity: 5, activeTasks: 2, hitlGate: true },
      { id: 'step-3', phaseId: 'phase-1', index: 3, title: 'MCP Configuration', description: 'Configure MCP servers', estimatedDuration: 20, completed: false, capacity: 3, activeTasks: 1 },
    ],
  },
  {
    id: 'phase-2',
    name: 'Orchestrator Setup',
    description: 'Configure autonomous agents',
    order: 1,
    steps: [
      { id: 'step-4', phaseId: 'phase-2', index: 4, title: 'Orchestrator Deploy', description: 'Deploy orchestrator instance', estimatedDuration: 30, completed: false, capacity: 2, activeTasks: 1 },
      { id: 'step-5', phaseId: 'phase-2', index: 5, title: 'Agent Provisioning', description: 'Provision sub-agents', estimatedDuration: 20, completed: false, capacity: 5, activeTasks: 0 },
      { id: 'step-6', phaseId: 'phase-2', index: 6, title: 'Prompt Profiles', description: 'Configure custom prompts', estimatedDuration: 45, completed: false, capacity: 3, activeTasks: 0 },
    ],
  },
  {
    id: 'phase-3',
    name: 'Client Ops',
    description: 'Client onboarding and management',
    order: 2,
    prerequisites: ['phase-1', 'phase-2'],
    steps: [
      { id: 'step-7', phaseId: 'phase-3', index: 7, title: 'First Client Onboard', description: 'Onboard initial client', estimatedDuration: 60, completed: false, capacity: 10, activeTasks: 3 },
      { id: 'step-8', phaseId: 'phase-3', index: 8, title: 'Blueprint Generation', description: 'Generate first blueprint', estimatedDuration: 1, completed: false, capacity: 20, activeTasks: 5 },
      { id: 'step-9', phaseId: 'phase-3', index: 9, title: 'Campaign Deploy', description: 'Deploy first campaign', estimatedDuration: 30, completed: false, capacity: 15, activeTasks: 2 },
    ],
  },
]

export function FirelineBoard({ phases = MOCK_PHASES, tasks, onTaskMove, onTaskApprove, className }: FirelineBoardProps) {
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set(['phase-1', 'phase-2']))
  const [activeStepIndex, setActiveStepIndex] = useState(2)

  const togglePhase = (phaseId: string) => {
    setExpandedPhases((prev) => {
      const next = new Set(prev)
      if (next.has(phaseId)) {
        next.delete(phaseId)
      } else {
        next.add(phaseId)
      }
      return next
    })
  }

  const getPhaseStatus = (phase: Phase): 'locked' | 'active' | 'complete' => {
    const allComplete = phase.steps.every((s) => s.completed)
    if (allComplete) return 'complete'
    
    const hasPrereqs = phase.prerequisites && phase.prerequisites.length > 0
    if (hasPrereqs) {
      const prereqsComplete = phase.prerequisites!.every((pid) => {
        const prereqPhase = phases.find((p) => p.id === pid)
        return prereqPhase?.steps.every((s) => s.completed)
      })
      if (!prereqsComplete) return 'locked'
    }
    
    return 'active'
  }

  const getStepTasks = (stepIndex: number): Task[] => {
    return tasks?.filter((t) => t.stepIndex === stepIndex) || []
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-mono font-bold">FIRELINE</h2>
          <p className="text-sm text-muted-foreground font-mono">40-Step Orchestration Pipeline</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm font-mono">
            <span className="text-muted-foreground">Progress:</span>{' '}
            <span className="text-primary font-semibold">{activeStepIndex + 1}/40</span>
          </div>
        </div>
      </div>

      {/* Phases */}
      <div className="space-y-3">
        {phases.map((phase) => {
          const status = getPhaseStatus(phase)
          const isExpanded = expandedPhases.has(phase.id)
          const isLocked = status === 'locked'
          const isComplete = status === 'complete'

          return (
            <motion.div
              key={phase.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                'glass rounded-lg overflow-hidden',
                isLocked && 'opacity-60',
                isComplete && 'neon-border-gold'
              )}
            >
              {/* Phase Header */}
              <button
                onClick={() => !isLocked && togglePhase(phase.id)}
                disabled={isLocked}
                className={cn(
                  'w-full flex items-center justify-between p-4 hover:bg-accent/50 transition-colors',
                  isLocked && 'cursor-not-allowed'
                )}
              >
                <div className="flex items-center gap-3">
                  {isExpanded ? (
                    <ChevronDown className="w-5 h-5" />
                  ) : (
                    <ChevronRight className="w-5 h-5" />
                  )}
                  
                  {isLocked && <Lock className="w-4 h-4 text-muted-foreground" />}
                  {isComplete && <CheckCircle2 className="w-4 h-4 text-success status-online" />}
                  {!isLocked && !isComplete && <Circle className="w-4 h-4 text-primary" />}

                  <div className="text-left">
                    <h3 className="font-mono font-semibold">{phase.name}</h3>
                    <p className="text-xs text-muted-foreground">{phase.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {phase.prerequisites && (
                    <div className="text-xs text-muted-foreground font-mono">
                      Requires: {phase.prerequisites.join(', ')}
                    </div>
                  )}
                  <div className="text-sm font-mono">
                    <span className="text-muted-foreground">{phase.steps.filter(s => s.completed).length}</span>
                    <span className="text-muted-foreground mx-1">/</span>
                    <span>{phase.steps.length}</span>
                  </div>
                </div>
              </button>

              {/* Phase Steps */}
              <AnimatePresence>
                {isExpanded && !isLocked && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className="border-t border-border"
                  >
                    <div className="p-4 space-y-3">
                      {phase.steps.map((step) => {
                        const stepTasks = getStepTasks(step.index)
                        const isActive = step.index === activeStepIndex
                        const hasHitl = step.hitlGate

                        return (
                          <motion.div
                            key={step.id}
                            layout
                            className={cn(
                              'p-3 rounded-lg border transition-all',
                              step.completed && 'border-success/40 bg-success/5',
                              isActive && 'border-primary/60 bg-primary/5 neon-border',
                              !step.completed && !isActive && 'border-border bg-card/50'
                            )}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs text-muted-foreground">
                                    STEP {step.index}
                                  </span>
                                  {step.completed && (
                                    <CheckCircle2 className="w-3 h-3 text-success" />
                                  )}
                                  {hasHitl && (
                                    <AlertCircle className="w-3 h-3 text-warning status-warning" />
                                  )}
                                </div>
                                <h4 className="font-semibold text-sm mt-1">{step.title}</h4>
                                <p className="text-xs text-muted-foreground">{step.description}</p>
                              </div>

                              <div className="text-right text-xs font-mono">
                                <div className="text-muted-foreground">
                                  {step.activeTasks}/{step.capacity}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {step.estimatedDuration}m
                                </div>
                              </div>
                            </div>

                            {/* Tasks in this step */}
                            {stepTasks.length > 0 && (
                              <div className="space-y-2 mt-3">
                                {stepTasks.map((task) => (
                                  <TaskCard
                                    key={task.id}
                                    task={task}
                                    onApprove={onTaskApprove}
                                    onDetails={(id) => console.log('Details:', id)}
                                  />
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
