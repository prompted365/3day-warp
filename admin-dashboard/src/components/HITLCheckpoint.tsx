import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, XCircle, FileText, Eye, Brain, Sparkles } from 'lucide-react';
import { HitlCheckpoint as HitlCheckpointType, Task } from '@/types/domain';
import { approvalConfetti, rejectionEffect } from '@/lib/confetti';

interface HITLCheckpointProps {
  checkpoint: HitlCheckpointType;
  task: Task;
  onApprove: (checkpointId: string, note?: string) => void;
  onReject: (checkpointId: string, note: string) => void;
  onCreateRule?: (checkpoint: HitlCheckpointType) => void;
}

const RISK_COLORS = {
  LOW: 'border-green-500/30 bg-green-950/20',
  MEDIUM: 'border-yellow-500/30 bg-yellow-950/20',
  HIGH: 'border-orange-500/30 bg-orange-950/20',
  CRITICAL: 'border-red-500/30 bg-red-950/20',
};

const RISK_ICONS = {
  LOW: CheckCircle,
  MEDIUM: AlertCircle,
  HIGH: AlertCircle,
  CRITICAL: XCircle,
};

export function HITLCheckpoint({
  checkpoint,
  task,
  onApprove,
  onReject,
  onCreateRule,
}: HITLCheckpointProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [note, setNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showDiff, setShowDiff] = useState(false);

  const RiskIcon = RISK_ICONS[checkpoint.riskLevel];
  const riskColor = RISK_COLORS[checkpoint.riskLevel];

  const handleApprove = async () => {
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
    onApprove(checkpoint.id, note || undefined);
    approvalConfetti();
    setIsProcessing(false);
  };

  const handleReject = async () => {
    if (!note.trim()) {
      alert('Please provide a rejection reason');
      return;
    }
    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
    onReject(checkpoint.id, note);
    rejectionEffect();
    setIsProcessing(false);
  };

  const handleCreateAutoRule = () => {
    if (onCreateRule) {
      onCreateRule(checkpoint);
      alert('Auto-approval rule created for similar scenarios');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`border rounded-lg p-4 glass ${riskColor} animate-breathing-border`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-white/10">
            <RiskIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Human Review Required</h3>
            <p className="text-xs text-white/60">{checkpoint.reason}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-1 rounded uppercase font-semibold ${
            checkpoint.riskLevel === 'LOW' ? 'bg-green-500/20 text-green-300' :
            checkpoint.riskLevel === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-300' :
            checkpoint.riskLevel === 'HIGH' ? 'bg-orange-500/20 text-orange-300' :
            'bg-red-500/20 text-red-300'
          }`}>
            {checkpoint.riskLevel}
          </span>
        </div>
      </div>

      {/* Task Context */}
      <div className="mb-3 p-3 bg-black/30 rounded border border-white/10">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-spark-blue" />
          <span className="text-xs font-mono font-semibold">{task.title}</span>
        </div>
        <p className="text-xs text-white/70">{task.description}</p>
        <div className="flex items-center gap-3 mt-2 text-xs text-white/50">
          <span>Client: {task.clientName}</span>
          <span>•</span>
          <span>Priority: {task.priority}</span>
          {task.estimatedCost && (
            <>
              <span>•</span>
              <span>Est. Cost: ${task.estimatedCost}</span>
            </>
          )}
        </div>
      </div>

      {/* Risk Assessment */}
      {checkpoint.context && (
        <div className="mb-3 p-3 bg-purple-950/20 rounded border border-purple-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-semibold">Risk Assessment</span>
          </div>
          <p className="text-xs text-white/80 leading-relaxed">{checkpoint.context}</p>
        </div>
      )}

      {/* Recommended Action */}
      {checkpoint.recommendedAction && (
        <div className="mb-3 p-3 bg-blue-950/20 rounded border border-blue-500/20">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-semibold">Recommended Action</span>
          </div>
          <p className="text-xs text-white/80">{checkpoint.recommendedAction}</p>
        </div>
      )}

      {/* Diff Viewer (Collapsible) */}
      {checkpoint.diff && (
        <div className="mb-3">
          <button
            onClick={() => setShowDiff(!showDiff)}
            className="w-full flex items-center justify-between p-2 rounded bg-white/5 hover:bg-white/10 transition-colors text-xs font-semibold"
          >
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>View Changes</span>
            </div>
            <span>{showDiff ? '▼' : '▶'}</span>
          </button>
          <AnimatePresence>
            {showDiff && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-2 p-3 bg-black/50 rounded border border-white/10 overflow-x-auto"
              >
                <pre className="text-xs font-mono whitespace-pre-wrap">{checkpoint.diff}</pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Additional Details (Collapsible) */}
      {checkpoint.metadata && Object.keys(checkpoint.metadata).length > 0 && (
        <div className="mb-3">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="w-full flex items-center justify-between p-2 rounded bg-white/5 hover:bg-white/10 transition-colors text-xs font-semibold"
          >
            <span>Additional Details</span>
            <span>{showDetails ? '▼' : '▶'}</span>
          </button>
          <AnimatePresence>
            {showDetails && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-2 p-3 bg-black/50 rounded border border-white/10 overflow-x-auto"
              >
                <pre className="text-xs font-mono">
                  {JSON.stringify(checkpoint.metadata, null, 2)}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Note Input */}
      <div className="mb-3">
        <label className="block text-xs font-medium mb-1">Review Note (optional)</label>
        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Add context for your decision..."
          className="w-full px-3 py-2 bg-black/30 border border-white/20 rounded-lg focus:border-spark-purple focus:outline-none text-sm resize-none"
          rows={2}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleApprove}
          disabled={isProcessing}
          className="flex-1 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 disabled:bg-white/10 disabled:cursor-not-allowed border border-green-500/30 rounded-lg text-green-300 font-semibold text-sm transition-all flex items-center justify-center gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          {isProcessing ? 'Processing...' : 'Approve'}
        </button>
        <button
          onClick={handleReject}
          disabled={isProcessing}
          className="flex-1 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 disabled:bg-white/10 disabled:cursor-not-allowed border border-red-500/30 rounded-lg text-red-300 font-semibold text-sm transition-all flex items-center justify-center gap-2"
        >
          <XCircle className="w-4 h-4" />
          {isProcessing ? 'Processing...' : 'Reject'}
        </button>
      </div>

      {/* Auto-Rule Creation */}
      {onCreateRule && checkpoint.riskLevel === 'LOW' && (
        <button
          onClick={handleCreateAutoRule}
          className="w-full mt-2 px-3 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 rounded text-purple-300 text-xs font-medium transition-all"
        >
          Create auto-approval rule for similar scenarios
        </button>
      )}

      {/* Timestamp */}
      <div className="mt-3 pt-3 border-t border-white/10 text-xs text-white/40">
        Created {new Date(checkpoint.createdAt).toLocaleString()}
      </div>
    </motion.div>
  );
}
