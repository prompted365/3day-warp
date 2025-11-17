/**
 * UXAgentChat - Conversational interface with slash commands
 * The UX Mediator Agent that handles user requests and delegates to orchestrator
 */

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Loader2, Sparkles, Zap, Check, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { SlashCommand } from '@/types/domain'

interface Message {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: Date
  command?: SlashCommand
  requiresHitl?: boolean
  delegatedTo?: 'orchestrator' | 'self'
}

interface UXAgentChatProps {
  onCommand?: (command: SlashCommand, args: Record<string, unknown>) => void
  className?: string
}

const SLASH_COMMANDS: Array<{ command: SlashCommand; description: string; example: string }> = [
  { command: '/mint-key', description: 'Mint a Requesty API key for an agency', example: '/mint-key agency-id=abc123' },
  { command: '/onboard-agency', description: 'Start agency onboarding flow', example: '/onboard-agency name="Acme AI"' },
  { command: '/configure-mcp', description: 'Configure MCP server', example: '/configure-mcp' },
  { command: '/create-hitl', description: 'Create HITL checkpoint rule', example: '/create-hitl' },
  { command: '/status', description: 'Get orchestrator status', example: '/status' },
  { command: '/route', description: 'Route task to specific agent', example: '/route task-id=123 agent=technical' },
  { command: '/assign', description: 'Assign task manually', example: '/assign task-id=123 user=@john' },
  { command: '/pause', description: 'Pause orchestrator', example: '/pause' },
  { command: '/resume', description: 'Resume orchestrator', example: '/resume' },
  { command: '/escalate', description: 'Escalate issue to human', example: '/escalate task-id=123' },
  { command: '/help', description: 'Show available commands', example: '/help' },
]

export function UXAgentChat({ onCommand, className }: UXAgentChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'agent',
      content: 'UX Mediator online. I can handle requests directly or delegate to the Orchestrator. Try typing `/help` to see available commands.',
      timestamp: new Date(),
      delegatedTo: 'self',
    },
  ])
  const [input, setInput] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [showCommands, setShowCommands] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Parse slash command
  const parseCommand = (text: string): { command: SlashCommand; args: Record<string, unknown> } | null => {
    if (!text.startsWith('/')) return null

    const parts = text.split(' ')
    const command = parts[0] as SlashCommand
    const args: Record<string, unknown> = {}

    // Parse key=value pairs
    parts.slice(1).forEach((part) => {
      const [key, value] = part.split('=')
      if (key && value) {
        args[key] = value.replace(/"/g, '')
      }
    })

    return { command, args }
  }

  const handleSend = async () => {
    if (!input.trim() || isThinking) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsThinking(true)

    // Simulate agent thinking
    setTimeout(() => {
      const parsed = parseCommand(input)

      let agentResponse: Message

      if (parsed) {
        // Handle slash command
        onCommand?.(parsed.command, parsed.args)

        const shouldDelegate = ['mint-key', 'onboard-agency', 'configure-mcp'].includes(
          parsed.command.replace('/', '')
        )

        agentResponse = {
          id: (Date.now() + 1).toString(),
          role: 'agent',
          content: shouldDelegate
            ? `Delegating to Orchestrator: ${parsed.command}. This will take a moment...`
            : `Executing ${parsed.command} directly. ${parsed.command === '/help' ? getHelpText() : 'Done ✓'}`,
          timestamp: new Date(),
          command: parsed.command,
          delegatedTo: shouldDelegate ? 'orchestrator' : 'self',
        }
      } else {
        // Natural language - decide whether to delegate
        const requiresOrchestrator = input.toLowerCase().includes('agency') || input.toLowerCase().includes('key')

        agentResponse = {
          id: (Date.now() + 1).toString(),
          role: 'agent',
          content: requiresOrchestrator
            ? `I'll delegate this to the Orchestrator for complex processing. Would you like me to proceed?`
            : `I can handle that! ${getMockResponse(input)}`,
          timestamp: new Date(),
          delegatedTo: requiresOrchestrator ? 'orchestrator' : 'self',
          requiresHitl: requiresOrchestrator,
        }
      }

      setMessages((prev) => [...prev, agentResponse])
      setIsThinking(false)
    }, 1000)
  }

  const getMockResponse = (input: string): string => {
    if (input.toLowerCase().includes('status')) {
      return 'Orchestrator: RUNNING, Load: 45%, Active Tasks: 12'
    }
    if (input.toLowerCase().includes('health')) {
      return 'All systems operational ✓'
    }
    return 'Task acknowledged and processing.'
  }

  const getHelpText = (): string => {
    return `\n\nAvailable commands:\n${SLASH_COMMANDS.map((c) => `${c.command} - ${c.description}`).join('\n')}`
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }

    if (input.startsWith('/')) {
      setShowCommands(true)
    } else {
      setShowCommands(false)
    }
  }

  return (
    <Card className={`flex flex-col h-full glass neon-border ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center ai-glow">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-mono font-semibold text-sm">UX Mediator</h3>
            <p className="text-xs text-muted-foreground">Agent-Human Interface</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-success status-online animate-pulse" />
          <span className="text-xs font-mono text-success">ACTIVE</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.role === 'user'
                    ? 'bg-primary/20 border border-primary/40'
                    : 'glass border border-border'
                }`}
              >
                {message.role === 'agent' && message.delegatedTo && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                    {message.delegatedTo === 'orchestrator' ? (
                      <Zap className="w-3 h-3" />
                    ) : (
                      <Check className="w-3 h-3" />
                    )}
                    <span>
                      {message.delegatedTo === 'orchestrator' ? 'Orchestrator' : 'Direct'}
                    </span>
                  </div>
                )}
                <p className="text-sm whitespace-pre-line">{message.content}</p>
                {message.command && (
                  <div className="mt-2 inline-block px-2 py-1 rounded bg-secondary/20 text-xs font-mono">
                    {message.command}
                  </div>
                )}
                {message.requiresHitl && (
                  <div className="mt-2 flex items-center gap-2">
                    <Button size="sm" className="h-7 text-xs bg-success">
                      Approve
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isThinking && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-muted-foreground"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm font-mono">UX Mediator is thinking...</span>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Command Autocomplete */}
      {showCommands && (
        <div className="border-t border-border p-2 max-h-40 overflow-y-auto">
          <div className="text-xs text-muted-foreground mb-2 font-mono">Available commands:</div>
          <div className="space-y-1">
            {SLASH_COMMANDS.filter((c) => c.command.includes(input)).map((cmd) => (
              <button
                key={cmd.command}
                className="w-full text-left px-2 py-1 rounded hover:bg-accent text-xs font-mono"
                onClick={() => setInput(cmd.example)}
              >
                <div className="font-semibold text-primary">{cmd.command}</div>
                <div className="text-muted-foreground">{cmd.description}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message or /command..."
            className="flex-1 bg-input border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring font-mono"
          />
          <Button onClick={handleSend} disabled={!input.trim() || isThinking} className="btn-magnetic">
            {isThinking ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 font-mono">
          Type <span className="text-primary">/help</span> for commands
        </p>
      </div>
    </Card>
  )
}
