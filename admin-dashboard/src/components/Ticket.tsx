import { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Clock, AlertCircle, XCircle, Loader2 } from 'lucide-react'

export type TicketState = 'INCOMING' | 'IN_PROGRESS' | 'WAITING' | 'REVIEW' | 'COMPLETE' | 'CANCELLED'
export type Station = 'BOH' | 'FOH' | 'POS' | 'MGMT' | 'OWNER'

interface TicketTask {
  id: string
  label: string
  completed: boolean
}

interface TicketProps {
  ticketNumber: string
  station: Station
  clientName: string
  orderDescription: string
  state: TicketState
  tasks?: TicketTask[]
  metadata?: Record<string, string>
  actions?: ReactNode
  className?: string
  onAccept?: () => void
  onDelegate?: () => void
  onComplete?: () => void
}

const stationColors: Record<Station, string> = {
  BOH: 'var(--color-station-boh)',
  FOH: 'var(--color-station-foh)',
  POS: 'var(--color-station-pos)',
  MGMT: 'var(--color-station-mgmt)',
  OWNER: 'var(--color-station-owner)',
}

const stateConfig: Record<TicketState, { color: string; icon: typeof Clock; label: string }> = {
  INCOMING: {
    color: 'var(--color-ticket-incoming)',
    icon: Loader2,
    label: 'Incoming',
  },
  IN_PROGRESS: {
    color: 'var(--color-ticket-progress)',
    icon: Clock,
    label: 'In Progress',
  },
  WAITING: {
    color: 'var(--color-ticket-waiting)',
    icon: AlertCircle,
    label: 'Waiting',
  },
  REVIEW: {
    color: 'var(--color-ticket-progress)',
    icon: Clock,
    label: 'Review',
  },
  COMPLETE: {
    color: 'var(--color-ticket-complete)',
    icon: CheckCircle2,
    label: 'Complete',
  },
  CANCELLED: {
    color: 'var(--color-ticket-error)',
    icon: XCircle,
    label: 'Cancelled',
  },
}

export function Ticket({
  ticketNumber,
  station,
  clientName,
  orderDescription,
  state,
  tasks = [],
  metadata = {},
  actions,
  className = '',
  onAccept,
  onDelegate,
  onComplete,
}: TicketProps) {
  const StateIcon = stateConfig[state].icon
  const stationColor = stationColors[station]
  const stateColor = stateConfig[state].color

  return (
    <Card
      className={`relative overflow-hidden border-2 font-mono transition-all ${className}`}
      style={{ borderColor: stationColor }}
    >
      {/* Thermal Printer Paper Effect - Top Edge */}
      <div
        className="absolute top-0 left-0 right-0 h-1 opacity-20"
        style={{ background: stationColor }}
      />

      {/* Header */}
      <div className="border-b-2 border-dashed border-current p-4" style={{ borderColor: stationColor }}>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-2xl font-bold tracking-tight">TICKET #{ticketNumber}</div>
            <div className="text-sm opacity-70">{station} STATION</div>
          </div>
          <div className="flex items-center gap-2">
            <StateIcon
              className={state === 'INCOMING' ? 'animate-spin' : ''}
              style={{ color: stateColor }}
            />
            <span className="text-xs font-semibold uppercase" style={{ color: stateColor }}>
              {stateConfig[state].label}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-4 p-4">
        {/* Client & Order */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="text-xs opacity-70">CLIENT:</span>
            <span className="text-lg font-bold">{clientName}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xs opacity-70">ORDER:</span>
            <span className="text-sm">{orderDescription}</span>
          </div>
        </div>

        {/* Tasks */}
        {tasks.length > 0 && (
          <div className="space-y-2 border-t-2 border-dashed border-current pt-4 opacity-50">
            <div className="text-xs font-semibold uppercase opacity-70">TASKS:</div>
            <div className="space-y-1">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center gap-2 text-sm">
                  <span>{task.completed ? '✓' : '☐'}</span>
                  <span className={task.completed ? 'line-through opacity-50' : ''}>
                    {task.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Metadata */}
        {Object.keys(metadata).length > 0 && (
          <div className="space-y-2 border-t-2 border-dashed border-current pt-4 opacity-50">
            {Object.entries(metadata).map(([key, value]) => (
              <div key={key} className="flex items-baseline justify-between text-xs">
                <span className="uppercase opacity-70">{key}:</span>
                <span className="font-semibold">{value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      {(actions || onAccept || onDelegate || onComplete) && (
        <div className="border-t-2 border-dashed border-current p-4" style={{ borderColor: stationColor }}>
          {actions || (
            <div className="flex gap-2">
              {state === 'INCOMING' && onAccept && (
                <Button onClick={onAccept} className="flex-1" size="lg">
                  ACCEPT
                </Button>
              )}
              {state === 'INCOMING' && onDelegate && (
                <Button onClick={onDelegate} variant="outline" className="flex-1" size="lg">
                  DELEGATE
                </Button>
              )}
              {(state === 'IN_PROGRESS' || state === 'REVIEW') && onComplete && (
                <Button onClick={onComplete} className="w-full" size="lg">
                  MARK COMPLETE
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Thermal Printer Paper Effect - Bottom Edge */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1 opacity-20"
        style={{ background: stationColor }}
      />
    </Card>
  )
}
