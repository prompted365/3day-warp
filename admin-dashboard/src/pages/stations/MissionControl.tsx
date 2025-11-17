import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Ticket } from '@/components/Ticket'
import {
  Sparkles,
  TrendingUp,
  DollarSign,
  Users,
  Activity,
  Zap,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'

// Mock data - replace with real data from API/store
const agencyStats = {
  name: 'Smith AI Solutions',
  month: 3,
  clientsActive: 10,
  mrr: 7000,
  platformCost: 497,
  netProfit: 6503,
  campaignRevenue: 8000,
  totalThisMonth: 14503,
}

const growthTrajectory = [
  { month: 1, clients: 5, profit: 3003 },
  { month: 2, clients: 8, profit: 5103 },
  { month: 3, clients: 10, profit: 6503, campaigns: 8000 },
]

const operationsHealth = [
  { operation: 'Technical Ops', key: 'TECH', processed: 8, capacity: 10, status: 'operational' },
  { operation: 'Client Relations', key: 'RELATIONS', processed: 5, capacity: 10, status: 'operational' },
  { operation: 'Revenue Ops', key: 'REVENUE', processed: 2, capacity: 10, status: 'operational' },
  { operation: 'Intelligence', key: 'INTEL', processed: 15, capacity: 20, status: 'nominal' },
]

const recentTasks = [
  {
    id: '0043',
    operation: 'Technical Ops',
    clientName: "Mike's Plumbing",
    status: 'Complete',
    state: 'COMPLETE' as const,
  },
  {
    id: '0042',
    operation: 'Client Relations',
    clientName: "Sarah's HVAC",
    status: 'In Progress',
    state: 'IN_PROGRESS' as const,
  },
  {
    id: '0041',
    operation: 'Revenue Ops',
    clientName: "Bob's Electrical",
    status: 'Complete',
    state: 'COMPLETE' as const,
  },
]

export function MissionControl() {
  const isFirstLogin = false // TODO: Check from auth store

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-lg"
              style={{ background: 'var(--color-ops-mission)' }}
            >
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="font-mono text-3xl font-bold tracking-tight">MISSION CONTROL</h1>
              <p className="font-mono text-sm opacity-70">{agencyStats.name}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Button asChild style={{ background: 'var(--color-ops-technical)' }}>
            <Link to="/stations/technical-ops">
              <Zap className="mr-2 h-4 w-4" />
              Technical Ops
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/blueprints/new">
              <Activity className="mr-2 h-4 w-4" />
              Generate Blueprint
            </Link>
          </Button>
        </div>
      </div>

      {/* First Login Welcome */}
      {isFirstLogin && (
        <Card className="border-2" style={{ borderColor: 'var(--color-spark-gold)' }}>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div
                  className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full"
                  style={{ background: 'var(--color-spark-gold)' }}
                >
                  <Sparkles className="h-8 w-8 text-black" />
                </div>
                <div className="flex-1 space-y-2">
                  <h2 className="font-mono text-2xl font-bold">
                    ✨ {agencyStats.name.toUpperCase()} IS LIVE ✨
                  </h2>
                  <p className="text-muted-foreground">
                    Welcome! Your command center is ready. Complete these quick start steps to launch
                    your first client.
                  </p>
                  <div className="space-y-2 pt-2">
                    <div className="font-mono text-sm">
                      <span className="opacity-70">1.</span> Test AI Employees (5-10 min)
                    </div>
                    <div className="font-mono text-sm">
                      <span className="opacity-70">2.</span> Generate first Blueprint (30 sec)
                    </div>
                    <div className="font-mono text-sm">
                      <span className="opacity-70">3.</span> Send demo to prospect
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button asChild className="flex-1">
                  <Link to="/test-ai">START TOUR</Link>
                </Button>
                <Button asChild variant="outline" className="flex-1">
                  <Link to="/stations/boh">GO TO BOH STATION</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Agency Stats - Month 3 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border border-primary/30">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-mono text-sm font-medium">Clients Active</CardTitle>
            <Users className="h-4 w-4 opacity-70" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-bold">{agencyStats.clientsActive}</div>
            <p className="font-mono text-xs opacity-70">Month {agencyStats.month}</p>
          </CardContent>
        </Card>

        <Card className="border border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-mono text-sm font-medium">MRR</CardTitle>
            <DollarSign className="h-4 w-4 opacity-70" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-bold">
              ${agencyStats.mrr.toLocaleString()}
            </div>
            <p className="font-mono text-xs opacity-70">Monthly Recurring Revenue</p>
          </CardContent>
        </Card>

        <Card className="border border-success/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-mono text-sm font-medium">Net Profit</CardTitle>
            <TrendingUp className="h-4 w-4 opacity-70" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-bold">
              ${agencyStats.netProfit.toLocaleString()}
            </div>
            <p className="font-mono text-xs opacity-70">
              After ${agencyStats.platformCost}/mo platform cost
            </p>
          </CardContent>
        </Card>

        <Card className="border border-warning/40">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-mono text-sm font-medium">Campaign Revenue</CardTitle>
            <Sparkles className="h-4 w-4 opacity-70" />
          </CardHeader>
          <CardContent>
            <div className="font-mono text-3xl font-bold">
              ${agencyStats.campaignRevenue.toLocaleString()}
            </div>
            <p className="font-mono text-xs opacity-70">This month's campaigns</p>
          </CardContent>
        </Card>
      </div>

      {/* Growth Trajectory */}
      <Card>
        <CardHeader>
          <CardTitle className="font-mono">GROWTH TRAJECTORY</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {growthTrajectory.map((month) => (
              <div
                key={month.month}
                className="flex items-center justify-between border-l-4 pl-4"
                style={{
                  borderColor:
                    month.month === agencyStats.month
                      ? 'var(--color-spark-gold)'
                      : 'var(--color-circuit-gray)',
                }}
              >
                <div className="space-y-1">
                  <div className="font-mono text-sm font-semibold">Month {month.month}</div>
                  <div className="font-mono text-xs opacity-70">
                    {month.clients} clients → ${month.profit.toLocaleString()} profit
                    {month.campaigns && ` (+ $${month.campaigns.toLocaleString()} campaigns)`}
                  </div>
                </div>
                {month.month === agencyStats.month && (
                  <div
                    className="font-mono text-xs font-semibold"
                    style={{ color: 'var(--color-spark-gold)' }}
                  >
                    CURRENT
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 border-t pt-4">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-sm opacity-70">TOTAL THIS MONTH:</span>
              <span className="font-mono text-2xl font-bold">
                ${agencyStats.totalThisMonth.toLocaleString()}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Station Health & Recent Tickets */}
      <div className="grid gap-6 md:grid-cols-2">
      {/* Operations Health */}
        <Card>
          <CardHeader>
            <CardTitle className="font-mono">OPERATIONS HEALTH</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {operationsHealth.map((op) => {
              const percentage = (op.processed / op.capacity) * 100
              const opsColors: Record<string, string> = {
                TECH: 'var(--color-ops-technical)',
                RELATIONS: 'var(--color-ops-relations)',
                REVENUE: 'var(--color-ops-revenue)',
                INTEL: 'var(--color-ops-intelligence)',
              }
              return (
                <div key={op.key} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full animate-pulse"
                        style={{ background: opsColors[op.key] }}
                      />
                      <span className="font-mono text-sm font-semibold">{op.operation}:</span>
                    </div>
                    <span className="font-mono text-xs opacity-70">
                      {op.processed} tasks processed today
                    </span>
                  </div>
                  <div className="relative h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full transition-all duration-500 ease-out"
                      style={{
                        width: `${percentage}%`,
                        background: opsColors[op.key],
                      }}
                    />
                  </div>
                </div>
              )
            })}
            <div className="pt-2">
              <div
                className="flex items-center gap-2 font-mono text-xs font-semibold"
                style={{ color: 'var(--color-ticket-complete)' }}
              >
                <span>✓</span>
                <span>All systems nominal</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="font-mono">RECENT TASKS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between border-l-4 pl-3 py-2 hover:bg-accent/50 transition-colors"
                style={{
                  borderColor:
                    task.state === 'COMPLETE'
                      ? 'var(--color-ticket-complete)'
                      : 'var(--color-ticket-progress)',
                }}
              >
                <div className="space-y-1">
                  <div className="font-mono text-sm font-semibold">
                    #{task.id} {task.operation}
                  </div>
                  <div className="font-mono text-xs opacity-70">{task.clientName}</div>
                </div>
                <div
                  className="font-mono text-xs font-semibold"
                  style={{
                    color:
                      task.state === 'COMPLETE'
                        ? 'var(--color-ticket-complete)'
                        : 'var(--color-ticket-progress)',
                  }}
                >
                  {task.status}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Strategic Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="font-mono">STRATEGIC ACTIONS</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <Button asChild className="justify-between" size="lg" variant="outline">
            <Link to="/scale">
              SCALE TO 15 CLIENTS
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild className="justify-between" size="lg" variant="outline">
            <Link to="/campaigns/new">
              LAUNCH CAMPAIGN
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild className="justify-between" size="lg" variant="outline">
            <Link to="/hire">
              HIRE VA
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild className="justify-between" size="lg" variant="outline">
            <Link to="/flow">
              VIEW 40-STEP FLOW
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
