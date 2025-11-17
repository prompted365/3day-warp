import { motion } from 'framer-motion';
import { Activity, Clock, CheckCircle2, AlertTriangle, Zap, TrendingUp, Users } from 'lucide-react';
import { Task } from '@/types/domain';

interface MissionControlDashboardProps {
  agencyId: string;
}

// Mock data
const MOCK_STATS = {
  orchestratorStatus: 'ACTIVE' as const,
  tasksToday: 24,
  tasksCompleted: 18,
  tasksPending: 6,
  avgCompletionTime: '12m',
  successRate: 94,
  activeClients: 8,
};

const MOCK_TODAY_TASKS: Task[] = [
  {
    id: 'task-1',
    agencyId: 'agency-1',
    phaseId: 'phase-3',
    stepIndex: 8,
    title: 'Generate Blueprint for Local Plumber',
    description: 'Analyze website and create AI receptionist config',
    status: 'IN_PROGRESS',
    assignedAgents: ['agent-blueprint'],
    clientName: "Mike's Plumbing",
    priority: 'HIGH',
    hitlRequired: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 15),
    updatedAt: new Date(),
    metadata: {},
  },
  {
    id: 'task-2',
    agencyId: 'agency-1',
    phaseId: 'phase-2',
    stepIndex: 5,
    title: 'Configure MCP Server for Client Ops',
    description: 'Setup MCP integration and test connectivity',
    status: 'COMPLETE',
    assignedAgents: ['agent-tech'],
    clientName: 'Acme Solutions',
    priority: 'MEDIUM',
    hitlRequired: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 45),
    updatedAt: new Date(Date.now() - 1000 * 60 * 5),
    metadata: {},
  },
  {
    id: 'task-3',
    agencyId: 'agency-1',
    phaseId: 'phase-1',
    stepIndex: 3,
    title: 'Onboard New Client: TechCorp',
    description: 'Setup initial account and configure preferences',
    status: 'INCOMING',
    assignedAgents: ['agent-ops'],
    clientName: 'TechCorp Inc',
    priority: 'URGENT',
    hitlRequired: true,
    hitlStatus: 'PENDING',
    createdAt: new Date(Date.now() - 1000 * 60 * 5),
    updatedAt: new Date(),
    metadata: {},
  },
];

const MOCK_MILESTONES = [
  { id: 1, title: 'Complete Blueprint Phase', progress: 75, dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2) },
  { id: 2, title: 'Onboard 10 New Clients', progress: 60, dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7) },
  { id: 3, title: 'Deploy Production AI Agents', progress: 30, dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14) },
];

const MOCK_ALERTS = [
  { id: 1, type: 'warning' as const, message: 'HITL approval needed for TechCorp onboarding', time: '5m ago' },
  { id: 2, type: 'info' as const, message: 'New MCP server connected successfully', time: '1h ago' },
];

const STATUS_COLORS = {
  INCOMING: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  IN_PROGRESS: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  WAITING: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  COMPLETE: 'bg-green-500/20 text-green-300 border-green-500/30',
  ERROR: 'bg-red-500/20 text-red-300 border-red-500/30',
};

export function MissionControlDashboard({ agencyId }: MissionControlDashboardProps) {
  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass neon-border rounded-lg p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold font-mono">MISSION CONTROL</h1>
            <p className="text-sm text-white/60 mt-1">Agency Operations Dashboard</p>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-lg">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm font-semibold text-green-300">
              ORCHESTRATOR {MOCK_STATS.orchestratorStatus}
            </span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-spark-blue" />
              <span className="text-xs text-white/60">Today</span>
            </div>
            <p className="text-2xl font-bold">{MOCK_STATS.tasksToday}</p>
            <p className="text-xs text-white/50 mt-1">
              {MOCK_STATS.tasksCompleted} completed
            </p>
          </div>

          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-spark-purple" />
              <span className="text-xs text-white/60">Avg Time</span>
            </div>
            <p className="text-2xl font-bold">{MOCK_STATS.avgCompletionTime}</p>
            <p className="text-xs text-white/50 mt-1">per task</p>
          </div>

          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span className="text-xs text-white/60">Success Rate</span>
            </div>
            <p className="text-2xl font-bold">{MOCK_STATS.successRate}%</p>
            <p className="text-xs text-green-400 mt-1">↑ 3% this week</p>
          </div>

          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-spark-gold" />
              <span className="text-xs text-white/60">Active Clients</span>
            </div>
            <p className="text-2xl font-bold">{MOCK_STATS.activeClients}</p>
            <p className="text-xs text-white/50 mt-1">total clients</p>
          </div>
        </div>
      </motion.div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Today's Queue + Milestones */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Queue */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass neon-border rounded-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-mono">TODAY'S QUEUE</h2>
              <span className="text-xs px-2 py-1 rounded bg-spark-purple/20 text-spark-purple font-bold">
                {MOCK_TODAY_TASKS.length}
              </span>
            </div>

            <div className="space-y-3">
              {MOCK_TODAY_TASKS.map(task => (
                <motion.div
                  key={task.id}
                  whileHover={{ scale: 1.01 }}
                  className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-spark-purple/30 transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm mb-1">{task.title}</h3>
                      <p className="text-xs text-white/60">{task.description}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded border ${STATUS_COLORS[task.status]}`}>
                      {task.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/50">
                    <span>{task.clientName}</span>
                    <span>•</span>
                    <span>{task.priority}</span>
                    {task.hitlRequired && (
                      <>
                        <span>•</span>
                        <span className="text-spark-gold">HITL Required</span>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Upcoming Milestones */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass neon-border rounded-lg p-6"
          >
            <h2 className="text-lg font-bold font-mono mb-4">UPCOMING MILESTONES</h2>
            <div className="space-y-4">
              {MOCK_MILESTONES.map(milestone => (
                <div key={milestone.id}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{milestone.title}</span>
                    <span className="text-xs text-white/60">
                      {Math.ceil((milestone.dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))}d
                    </span>
                  </div>
                  <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${milestone.progress}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="h-full bg-gradient-to-r from-spark-purple to-spark-blue"
                    />
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-white/50">{milestone.progress}% complete</span>
                    <span className="text-xs text-white/50">
                      Due {milestone.dueDate.toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Column - Alerts */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {/* Alerts */}
          <div className="glass neon-border rounded-lg p-6">
            <h2 className="text-lg font-bold font-mono mb-4">ALERTS</h2>
            <div className="space-y-3">
              {MOCK_ALERTS.map(alert => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg border ${
                    alert.type === 'warning'
                      ? 'bg-yellow-500/10 border-yellow-500/30'
                      : 'bg-blue-500/10 border-blue-500/30'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {alert.type === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <Activity className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white/90">{alert.message}</p>
                      <p className="text-xs text-white/50 mt-1">{alert.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass neon-border rounded-lg p-6">
            <h2 className="text-lg font-bold font-mono mb-4">QUICK ACTIONS</h2>
            <div className="space-y-2">
              <button className="w-full px-4 py-2 bg-spark-purple/20 hover:bg-spark-purple/30 border border-spark-purple/30 rounded-lg text-sm font-semibold transition-all text-left">
                Create New Task
              </button>
              <button className="w-full px-4 py-2 bg-spark-blue/20 hover:bg-spark-blue/30 border border-spark-blue/30 rounded-lg text-sm font-semibold transition-all text-left">
                View Course Progress
              </button>
              <button className="w-full px-4 py-2 bg-spark-gold/20 hover:bg-spark-gold/30 border border-spark-gold/30 rounded-lg text-sm font-semibold transition-all text-left">
                Review HITL Queue
              </button>
            </div>
          </div>

          {/* Performance Trend */}
          <div className="glass neon-border rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-green-400" />
              <h2 className="text-lg font-bold font-mono">PERFORMANCE</h2>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-white/60">Task Completion</span>
                  <span className="text-xs font-bold text-green-400">+12%</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-green-400 to-emerald-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-white/60">Client Satisfaction</span>
                  <span className="text-xs font-bold text-green-400">+8%</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-4/5 bg-gradient-to-r from-green-400 to-emerald-400" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-white/60">Response Time</span>
                  <span className="text-xs font-bold text-green-400">-15%</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-2/3 bg-gradient-to-r from-blue-400 to-cyan-400" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
