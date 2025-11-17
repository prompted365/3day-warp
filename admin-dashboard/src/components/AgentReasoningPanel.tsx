import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Eye, EyeOff, Download, Zap, Cpu } from 'lucide-react';
import { ReasoningEvent, StreamEvent } from '@/types/domain';
import { getWebSocketClient } from '@/lib/websocket';

interface AgentReasoningPanelProps {
  agentId?: string;
  orchestratorId?: string;
}

interface ReasoningBlock {
  id: string;
  timestamp: number;
  agentName: string;
  type: 'thought' | 'action' | 'observation' | 'decision';
  content: string;
  isPrivate: boolean;
  metadata?: Record<string, unknown>;
}

const REASONING_COLORS = {
  thought: 'border-purple-500/30 bg-purple-950/20',
  action: 'border-blue-500/30 bg-blue-950/20',
  observation: 'border-teal-500/30 bg-teal-950/20',
  decision: 'border-amber-500/30 bg-amber-950/20',
};

const REASONING_ICONS = {
  thought: Brain,
  action: Zap,
  observation: Eye,
  decision: Cpu,
};

export function AgentReasoningPanel({ agentId, orchestratorId }: AgentReasoningPanelProps) {
  const [blocks, setBlocks] = useState<ReasoningBlock[]>([]);
  const [showPrivate, setShowPrivate] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const wsClient = useRef(getWebSocketClient());

  useEffect(() => {
    const handleReasoningDelta = (event: StreamEvent) => {
      if (event.type === 'agent.reasoning.delta') {
        const payload = event.payload as ReasoningEvent;
        
        // Filter by agent or orchestrator if specified
        if (agentId && payload.agentId !== agentId) return;
        if (orchestratorId && payload.orchestratorId !== orchestratorId) return;

        setIsStreaming(true);
        
        const newBlock: ReasoningBlock = {
          id: `${Date.now()}-${Math.random()}`,
          timestamp: Date.now(),
          agentName: payload.agentName || 'Unknown Agent',
          type: payload.type || 'thought',
          content: payload.content || '',
          isPrivate: payload.isPrivate || false,
          metadata: payload.metadata,
        };

        setBlocks(prev => [...prev, newBlock]);
      }
    };

    const handleReasoningDone = () => {
      setIsStreaming(false);
    };

    wsClient.current.on('agent.reasoning.delta', handleReasoningDelta);
    wsClient.current.on('agent.reasoning.done', handleReasoningDone);

    return () => {
      wsClient.current.off('agent.reasoning.delta', handleReasoningDelta);
      wsClient.current.off('agent.reasoning.done', handleReasoningDone);
    };
  }, [agentId, orchestratorId]);

  useEffect(() => {
    // Auto-scroll to bottom when new blocks arrive
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [blocks]);

  const handleExport = () => {
    const transcript = blocks
      .filter(b => showPrivate || !b.isPrivate)
      .map(b => `[${new Date(b.timestamp).toISOString()}] ${b.agentName} (${b.type}): ${b.content}`)
      .join('\n\n');
    
    const blob = new Blob([transcript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reasoning-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visibleBlocks = blocks.filter(b => showPrivate || !b.isPrivate);

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-void-black to-slate-950 glass neon-border rounded-lg">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-spark-purple" />
          <h3 className="text-sm font-semibold font-mono uppercase tracking-wide">
            Agent Reasoning
          </h3>
          {isStreaming && (
            <motion.div
              className="w-2 h-2 rounded-full bg-spark-blue"
              animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPrivate(!showPrivate)}
            className="p-2 rounded hover:bg-white/10 transition-colors"
            title={showPrivate ? 'Hide private thoughts' : 'Show private thoughts'}
          >
            {showPrivate ? (
              <Eye className="w-4 h-4 text-spark-blue" />
            ) : (
              <EyeOff className="w-4 h-4 text-gray-500" />
            )}
          </button>
          <button
            onClick={handleExport}
            className="p-2 rounded hover:bg-white/10 transition-colors"
            title="Export transcript"
          >
            <Download className="w-4 h-4 text-spark-gold" />
          </button>
        </div>
      </div>

      {/* Reasoning Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-white/20">
        <AnimatePresence mode="popLayout">
          {visibleBlocks.map((block, idx) => {
            const Icon = REASONING_ICONS[block.type];
            const colorClass = REASONING_COLORS[block.type];
            
            return (
              <motion.div
                key={block.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className={`border rounded-lg p-3 ${colorClass} ${block.isPrivate ? 'border-dashed' : ''}`}
              >
                <div className="flex items-start gap-2">
                  <Icon className="w-4 h-4 mt-1 flex-shrink-0 text-white/70" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-white/50">
                        {new Date(block.timestamp).toLocaleTimeString()}
                      </span>
                      <span className="text-xs font-semibold text-white/80">
                        {block.agentName}
                      </span>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-white/10 text-white/60 uppercase">
                        {block.type}
                      </span>
                      {block.isPrivate && (
                        <span className="text-xs px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 uppercase">
                          Private
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white/90 leading-relaxed whitespace-pre-wrap font-mono">
                      {block.content}
                    </p>
                    {block.metadata && Object.keys(block.metadata).length > 0 && (
                      <details className="mt-2">
                        <summary className="text-xs text-white/50 cursor-pointer hover:text-white/70">
                          Metadata
                        </summary>
                        <pre className="text-xs text-white/60 mt-1 p-2 bg-black/30 rounded overflow-x-auto">
                          {JSON.stringify(block.metadata, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        {visibleBlocks.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <Brain className="w-12 h-12 text-white/20 mb-4" />
            <p className="text-sm text-white/50 font-mono">
              Waiting for agent reasoning...
            </p>
            <p className="text-xs text-white/30 mt-2">
              Stream will appear here as agents think and act
            </p>
          </div>
        )}
        
        <div ref={bottomRef} />
      </div>

      {/* Status Bar */}
      <div className="border-t border-white/10 p-2 px-4 flex items-center justify-between text-xs text-white/50">
        <span>{visibleBlocks.length} thoughts</span>
        {!showPrivate && (
          <span className="text-amber-400">Private thoughts hidden</span>
        )}
      </div>
    </div>
  );
}
