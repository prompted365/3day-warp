/**
 * TaskCard - Animated card for tasks in the Fireline pipeline
 * Features: drag support, status animations, quick actions, glow effects
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, User, AlertCircle, Check, MoreVertical, Play, Pause } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Task, TaskStatus } from '@/types/domain'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface TaskCardProps {
  task: Task
  onHold?: (taskId: string) => void
  onApprove?: (taskId: string) => void
  onDelegate?: (taskId: string) => void
  onDetails?: (taskId: string) => void
  isDragging?: boolean
  className?: string
}

const statusConfig: Record<TaskStatus, { color: string; label: string; icon: React.ElementType }> = {
  INCOMING: {
    color: 'var(--color-ticket-incoming)',
    label: 'Incoming',
    icon: AlertCircle,
  },
  IN_PROGRESS: {
    color: 'var(--color-ticket-progress)',
    label: 'In Progress',
    icon: Play,
  },
  WAITING: {
    color: 'var(--color-ticket-waiting)',
    label: 'Waiting',
    icon: Pause,
  },
  COMPLETE: {
    color: 'var(--color-ticket-complete)',
    label: 'Complete',
    icon: Check,
  },
  ERROR: {
    color: 'var(--color-ticket-error)',
    label: 'Error',
    icon: AlertCircle,
  },
}

export function TaskCard({
  task,
  onHold,
  onApprove,
  onDelegate,
  onDetails,
  isDragging = false,
  className,
}: TaskCardProps) {
  const [showActions, setShowActions] = useState(false)
  const config = statusConfig[task.status]

  // Calculate time elapsed
  const timeElapsed = formatDistanceToNow(task.createdAt, { addSuffix: true })

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ scale: isDragging ? 1 : 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className={cn('group relative', className)}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <Card
        className={cn(
          'surface-steel border-l-4 transition-all duration-200',
          task.hitlRequired && 'animate-breathing-border',
          isDragging && 'opacity-50 rotate-2'
        )}
        style={{
          borderLeftColor: config.color,
        }}
      >
        <div className="p-4 space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-sm truncate">{task.title}</h4>
              {task.clientName && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <User className="h-3 w-3" />
                  {task.clientName}
                </p>
              )}
            </div>

            {/* Status indicator */}
            <div
              className="flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium animate-glow-pulse"
              style={{
                backgroundColor: `${config.color}20`,
                color: config.color,
              }}
            >
              <config.icon className="h-3 w-3" />
              <span>{config.label}</span>
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>
          )}

          {/* Metadata */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {timeElapsed}
            </div>

            {task.assignedAgents.length > 0 && (
              <div className="flex items-center gap-1">
                <div className="flex -space-x-1">
                  {task.assignedAgents.slice(0, 3).map((agentId, i) => (
                    <div
                      key={agentId}
                      className="h-5 w-5 rounded-full border-2 border-background flex items-center justify-center text-[10px] font-medium"
                      style={{
                        backgroundColor: config.color,
                        zIndex: 3 - i,
                      }}
                    >
                      {agentId.slice(0, 1).toUpperCase()}
                    </div>
                  ))}
                </div>
                {task.assignedAgents.length > 3 && (
                  <span className="text-xs">+{task.assignedAgents.length - 3}</span>
                )}
              </div>
            )}

            {task.priority === 'URGENT' && (
              <span className="text-xs font-semibold text-warning-500">⚡ URGENT</span>
            )}
          </div>

          {/* HITL indicator */}
          {task.hitlRequired && (
            <div
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium animate-pulse-slow"
              style={{
                backgroundColor: 'var(--color-warning-500)',
                color: 'black',
              }}
            >
              <AlertCircle className="h-3 w-3" />
              <span>Human approval required</span>
            </div>
          )}

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{
              opacity: showActions ? 1 : 0,
              height: showActions ? 'auto' : 0,
            }}
            className="flex items-center gap-2 overflow-hidden"
          >
            {onDetails && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs"
                onClick={() => onDetails(task.id)}
              >
                Details
              </Button>
            )}

            {onHold && task.status !== 'WAITING' && (
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => onHold(task.id)}
              >
                <Pause className="h-3 w-3 mr-1" />
                Hold
              </Button>
            )}

            {onApprove && task.hitlRequired && task.hitlStatus === 'PENDING' && (
              <Button
                size="sm"
                className="h-7 text-xs"
                style={{ backgroundColor: 'var(--color-success-500)' }}
                onClick={() => onApprove(task.id)}
              >
                <Check className="h-3 w-3 mr-1" />
                Approve
              </Button>
            )}

            {onDelegate && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0"
                onClick={() => onDelegate(task.id)}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            )}
          </motion.div>
        </div>

        {/* Drag indicator */}
        {isDragging && (
          <div className="absolute inset-0 border-2 border-dashed border-primary rounded-lg pointer-events-none" />
        )}
      </Card>

      {/* Glow trail on hover */}
      {!isDragging && (
        <div
          className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-30 transition-opacity pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, ${config.color}40, transparent 70%)`,
          }}
        />
      )}
    </motion.div>
  )
}
