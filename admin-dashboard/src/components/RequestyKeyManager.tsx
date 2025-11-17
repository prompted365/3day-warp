import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Copy, RotateCw, Trash2, Plus, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { RequestyKey } from '@/types/domain';
import { keyMintedConfetti } from '@/lib/confetti';

interface RequestyKeyManagerProps {
  agencyId?: string;
}

// Mock data for demo - will be replaced with real API calls
const MOCK_KEYS: RequestyKey[] = [
  {
    id: 'key-1',
    agencyId: 'agency-alpha',
    maskedKey: 'rq_••••••••••••••8f3a',
    scopes: ['read:tasks', 'write:tasks', 'read:agents'],
    createdAt: new Date('2024-01-15'),
    createdBy: 'admin@example.com',
    lastUsedAt: new Date('2024-01-20'),
    status: 'ACTIVE',
  },
  {
    id: 'key-2',
    agencyId: 'agency-beta',
    maskedKey: 'rq_••••••••••••••2b1c',
    scopes: ['read:tasks', 'write:tasks', 'read:mcp', 'write:mcp'],
    createdAt: new Date('2024-01-18'),
    createdBy: 'admin@example.com',
    lastUsedAt: new Date('2024-01-21'),
    status: 'ACTIVE',
  },
  {
    id: 'key-3',
    agencyId: 'agency-gamma',
    maskedKey: 'rq_••••••••••••••9d4e',
    scopes: ['read:tasks'],
    createdAt: new Date('2024-01-10'),
    createdBy: 'admin@example.com',
    lastUsedAt: undefined,
    status: 'REVOKED',
  },
];

const AVAILABLE_SCOPES = [
  { value: 'read:tasks', label: 'Read Tasks' },
  { value: 'write:tasks', label: 'Write Tasks' },
  { value: 'read:agents', label: 'Read Agents' },
  { value: 'write:agents', label: 'Write Agents' },
  { value: 'read:mcp', label: 'Read MCP Config' },
  { value: 'write:mcp', label: 'Write MCP Config' },
  { value: 'admin', label: 'Full Admin Access' },
];

export function RequestyKeyManager({ agencyId }: RequestyKeyManagerProps) {
  const [keys, setKeys] = useState<RequestyKey[]>(
    agencyId ? MOCK_KEYS.filter(k => k.agencyId === agencyId) : MOCK_KEYS
  );
  const [showForm, setShowForm] = useState(false);
  const [newKeyAgencyId, setNewKeyAgencyId] = useState(agencyId || '');
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>(['read:tasks']);
  const [mintedKey, setMintedKey] = useState<string | null>(null);
  const [showMintedKey, setShowMintedKey] = useState(true);
  const [isMinting, setIsMinting] = useState(false);

  const handleMintKey = async () => {
    setIsMinting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newKey: RequestyKey = {
      id: `key-${Date.now()}`,
      agencyId: newKeyAgencyId,
      maskedKey: `rq_••••••••••••••${Math.random().toString(36).substr(2, 4)}`,
      scopes: newKeyScopes,
      createdAt: new Date(),
      createdBy: 'admin@example.com',
      status: 'ACTIVE',
    };
    
    // The full key is only shown once
    const fullKey = `rq_${Math.random().toString(36).substr(2, 32)}`;
    setMintedKey(fullKey);
    setKeys(prev => [newKey, ...prev]);
    setIsMinting(false);
    
    keyMintedConfetti();
    
    // Reset form
    setNewKeyAgencyId(agencyId || '');
    setNewKeyScopes(['read:tasks']);
  };

  const handleRotateKey = async (keyId: string) => {
    setKeys(prev => prev.map(k => 
      k.id === keyId 
        ? { ...k, maskedKey: `rq_••••••••••••••${Math.random().toString(36).substr(2, 4)}` }
        : k
    ));
    keyMintedConfetti();
  };

  const handleRevokeKey = async (keyId: string) => {
    setKeys(prev => prev.map(k => 
      k.id === keyId 
        ? { ...k, status: 'REVOKED' as const }
        : k
    ));
  };

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key);
  };

  const handleCloseMintedKey = () => {
    setMintedKey(null);
    setShowForm(false);
    setShowMintedKey(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-mono flex items-center gap-2">
            <Key className="w-6 h-6 text-spark-gold" />
            Requesty Key Manager
          </h2>
          <p className="text-sm text-white/60 mt-1">
            Mint and manage API keys for agency access
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-spark-purple hover:bg-spark-purple/80 text-white rounded-lg font-semibold flex items-center gap-2 transition-all neon-border-purple"
        >
          <Plus className="w-4 h-4" />
          Mint New Key
        </button>
      </div>

      {/* Minted Key Display */}
      <AnimatePresence>
        {mintedKey && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-6 bg-gradient-to-r from-green-950/50 to-emerald-950/50 border border-green-500/30 rounded-lg glass"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <h3 className="font-semibold text-green-300">Key Minted Successfully!</h3>
              </div>
              <button
                onClick={handleCloseMintedKey}
                className="text-white/50 hover:text-white/80 text-sm"
              >
                ✕
              </button>
            </div>
            <p className="text-sm text-white/70 mb-3">
              Copy this key now. It will only be shown once.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 p-3 bg-black/50 rounded border border-white/10 font-mono text-sm">
                {showMintedKey ? mintedKey : '•'.repeat(mintedKey.length)}
              </div>
              <button
                onClick={() => setShowMintedKey(!showMintedKey)}
                className="p-3 rounded bg-white/10 hover:bg-white/20 transition-colors"
                title={showMintedKey ? 'Hide key' : 'Show key'}
              >
                {showMintedKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                onClick={() => handleCopyKey(mintedKey)}
                className="p-3 rounded bg-green-500/20 hover:bg-green-500/30 transition-colors"
                title="Copy to clipboard"
              >
                <Copy className="w-4 h-4 text-green-400" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mint Form */}
      <AnimatePresence>
        {showForm && !mintedKey && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-6 glass neon-border rounded-lg space-y-4"
          >
            <h3 className="font-semibold font-mono">New Requesty Key</h3>
            
            {!agencyId && (
              <div>
                <label className="block text-sm font-medium mb-2">Agency ID</label>
                <input
                  type="text"
                  value={newKeyAgencyId}
                  onChange={e => setNewKeyAgencyId(e.target.value)}
                  placeholder="agency-alpha"
                  className="w-full px-3 py-2 bg-black/30 border border-white/20 rounded-lg focus:border-spark-purple focus:outline-none"
                />
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium mb-2">Scopes</label>
              <div className="grid grid-cols-2 gap-2">
                {AVAILABLE_SCOPES.map(scope => (
                  <label key={scope.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newKeyScopes.includes(scope.value)}
                      onChange={e => {
                        if (e.target.checked) {
                          setNewKeyScopes(prev => [...prev, scope.value]);
                        } else {
                          setNewKeyScopes(prev => prev.filter(s => s !== scope.value));
                        }
                      }}
                      className="rounded border-white/20"
                    />
                    <span className="text-sm">{scope.label}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleMintKey}
                disabled={!newKeyAgencyId || newKeyScopes.length === 0 || isMinting}
                className="flex-1 px-4 py-2 bg-spark-gold hover:bg-spark-gold/80 disabled:bg-white/10 disabled:cursor-not-allowed text-black font-semibold rounded-lg transition-all"
              >
                {isMinting ? (
                  <motion.span
                    className="flex items-center justify-center gap-2"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <RotateCw className="w-4 h-4" />
                    Minting...
                  </motion.span>
                ) : (
                  'Mint Key'
                )}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keys List */}
      <div className="space-y-3">
        {keys.map(key => (
          <motion.div
            key={key.id}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 glass rounded-lg border ${
              key.status === 'ACTIVE' 
                ? 'border-spark-blue/30' 
                : 'border-white/10 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm font-semibold">{key.agencyId}</span>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    key.status === 'ACTIVE' 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {key.status}
                  </span>
                </div>
                <div className="font-mono text-xs text-white/50">{key.maskedKey}</div>
              </div>
              {key.status === 'ACTIVE' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCopyKey(key.maskedKey)}
                    className="p-2 rounded bg-white/10 hover:bg-white/20 transition-colors"
                    title="Copy masked key"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleRotateKey(key.id)}
                    className="p-2 rounded bg-spark-purple/20 hover:bg-spark-purple/30 transition-colors"
                    title="Rotate key"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleRevokeKey(key.id)}
                    className="p-2 rounded bg-red-500/20 hover:bg-red-500/30 transition-colors"
                    title="Revoke key"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-1 mb-2">
              {key.scopes.map(scope => (
                <span key={scope} className="text-xs px-2 py-0.5 rounded bg-white/10 text-white/70">
                  {scope}
                </span>
              ))}
            </div>
            <div className="text-xs text-white/40 space-y-1">
              <div>Created: {key.createdAt.toLocaleDateString()} by {key.createdBy}</div>
              {key.lastUsedAt && (
                <div>Last used: {key.lastUsedAt.toLocaleDateString()}</div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {keys.length === 0 && (
        <div className="text-center py-12">
          <Key className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <p className="text-white/50">No keys minted yet</p>
          <p className="text-sm text-white/30 mt-1">Click "Mint New Key" to get started</p>
        </div>
      )}
    </div>
  );
}
