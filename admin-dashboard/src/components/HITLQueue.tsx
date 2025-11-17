import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Filter, Search, Clock } from 'lucide-react';
import { HitlCheckpoint, Task } from '@/types/domain';
import { HITLCheckpoint } from './HITLCheckpoint';
import { getWebSocketClient } from '@/lib/websocket';

interface HITLQueueProps {
  agencyId?: string;
}

// Mock data for demo
const MOCK_CHECKPOINTS: Array<{ checkpoint: HitlCheckpoint; task: Task }> = [
  {
    checkpoint: {
      id: 'hitl-1',
      taskId: 'task-1',
      reason: 'High-cost operation requires manual approval',
      riskLevel: 'MEDIUM',
      context: 'This task will generate a new API key with full admin access for a new agency. The estimated setup cost is $150.',
      recommendedAction: 'Approve if agency credentials are verified. Check agency documentation before proceeding.',
      metadata: {
        estimatedCost: 150,
        accessLevel: 'admin',
        agencyTier: 'enterprise',
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 5),
      status: 'PENDING',
    },
    task: {
      id: 'task-1',
      agencyId: 'agency-alpha',
      phaseId: 'phase-1',
      stepIndex: 2,
      title: 'Mint Admin Key for Enterprise Agency',
      description: 'Create full admin API key for verified enterprise client',
      status: 'WAITING',
      assignedAgents: ['agent-ops'],
      clientName: 'TechCorp Solutions',
      priority: 'HIGH',
      hitlRequired: true,
      hitlStatus: 'PENDING',
      estimatedCost: 150,
      createdAt: new Date(Date.now() - 1000 * 60 * 10),
      updatedAt: new Date(),
      metadata: {},
    },
  },
  {
    checkpoint: {
      id: 'hitl-2',
      taskId: 'task-2',
      reason: 'Blueprint deployment to production environment',
      riskLevel: 'HIGH',
      context: 'Agent is attempting to deploy a new AI receptionist blueprint to production. This will affect live client operations.',
      recommendedAction: 'Review blueprint configuration and test results before approval. Ensure rollback plan is in place.',
      diff: `--- blueprint-v1.json\n+++ blueprint-v2.json\n@@ -12,7 +12,7 @@\n   "greeting": "Thank you for calling Mike's Plumbing",\n-  "model": "gpt-3.5-turbo",\n+  "model": "gpt-4",\n   "temperature": 0.7,\n-  "maxTokens": 150\n+  "maxTokens": 500`,
      metadata: {
        environment: 'production',
        clientId: 'client-789',
        blueprintVersion: '2.0',
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 2),
      status: 'PENDING',
    },
    task: {
      id: 'task-2',
      agencyId: 'agency-beta',
      phaseId: 'phase-3',
      stepIndex: 8,
      title: 'Deploy Blueprint v2.0 to Production',
      description: 'Upgrade AI receptionist to GPT-4 with extended context',
      status: 'WAITING',
      assignedAgents: ['agent-blueprint', 'agent-deploy'],
      clientName: "Mike's Plumbing",
      priority: 'URGENT',
      hitlRequired: true,
      hitlStatus: 'PENDING',
      estimatedCost: 250,
      createdAt: new Date(Date.now() - 1000 * 60 * 8),
      updatedAt: new Date(),
      metadata: {},
    },
  },
];

export function HITLQueue({ agencyId }: HITLQueueProps) {
  const [queue, setQueue] = useState(MOCK_CHECKPOINTS);
  const [filter, setFilter] = useState<'ALL' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const wsClient = useRef(getWebSocketClient());

  useEffect(() => {
    const handleHitlRequired = (event: any) => {
      if (event.type === 'hitl.required') {
        // Add new checkpoint to queue
        console.log('New HITL checkpoint:', event.payload);
        // TODO: Update queue with real data
      }
    };

    wsClient.current.on('hitl.required', handleHitlRequired);

    return () => {
      wsClient.current.off('hitl.required', handleHitlRequired);
    };
  }, []);

  const handleApprove = (checkpointId: string, note?: string) => {
    console.log('Approving checkpoint:', checkpointId, note);
    setQueue(prev => prev.filter(item => item.checkpoint.id !== checkpointId));
    // TODO: Emit hitl.approved event via WebSocket
  };

  const handleReject = (checkpointId: string, note: string) => {
    console.log('Rejecting checkpoint:', checkpointId, note);
    setQueue(prev => prev.filter(item => item.checkpoint.id !== checkpointId));
    // TODO: Emit hitl.rejected event via WebSocket
  };

  const handleCreateRule = (checkpoint: HitlCheckpoint) => {
    console.log('Creating auto-approval rule:', checkpoint);
    // TODO: Implement rule creation
  };

  const filteredQueue = queue.filter(item => {
    const matchesFilter = filter === 'ALL' || item.checkpoint.riskLevel === filter;
    const matchesSearch = !searchQuery || 
      item.task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.task.clientName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAgency = !agencyId || item.task.agencyId === agencyId;
    return matchesFilter && matchesSearch && matchesAgency;
  });

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-void-black to-slate-950 glass neon-border rounded-lg">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-spark-gold" />
            <h3 className="text-sm font-semibold font-mono uppercase tracking-wide">
              HITL Queue
            </h3>
            <span className="text-xs px-2 py-1 rounded bg-spark-gold/20 text-spark-gold font-bold">
              {filteredQueue.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-white/50" />
            <span className="text-xs text-white/50">
              Oldest: {queue.length > 0 ? Math.floor((Date.now() - queue[0].checkpoint.createdAt.getTime()) / 60000) : 0}m
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tasks or clients..."
            className="w-full pl-10 pr-4 py-2 bg-black/30 border border-white/20 rounded-lg focus:border-spark-purple focus:outline-none text-sm"
          />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-white/50" />
          <div className="flex gap-1 flex-wrap">
            {['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(level => (
              <button
                key={level}
                onClick={() => setFilter(level as any)}
                className={`px-2 py-1 rounded text-xs font-semibold transition-all ${
                  filter === level
                    ? 'bg-spark-purple text-white'
                    : 'bg-white/10 text-white/60 hover:bg-white/20'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Queue List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/20">
        <AnimatePresence mode="popLayout">
          {filteredQueue.map(({ checkpoint, task }) => (
            <HITLCheckpoint
              key={checkpoint.id}
              checkpoint={checkpoint}
              task={task}
              onApprove={handleApprove}
              onReject={handleReject}
              onCreateRule={handleCreateRule}
            />
          ))}
        </AnimatePresence>

        {filteredQueue.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <AlertCircle className="w-12 h-12 text-white/20 mb-4" />
            <p className="text-sm text-white/50 font-mono">
              {queue.length === 0 ? 'No pending approvals' : 'No results found'}
            </p>
            <p className="text-xs text-white/30 mt-2">
              {queue.length === 0 
                ? 'HITL checkpoints will appear here when human review is needed'
                : 'Try adjusting your filters'
              }
            </p>
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="border-t border-white/10 p-3 flex items-center justify-between text-xs">
        <span className="text-white/50">
          {filteredQueue.length} of {queue.length} checkpoints
        </span>
        <div className="flex gap-3 text-white/50">
          <span>Avg wait: 4m</span>
          <span>•</span>
          <span>Approved today: 12</span>
        </div>
      </div>
    </div>
  );
}
