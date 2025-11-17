/**
 * Command Palette - Cmd+K quick actions
 * 2027-ready with framer-motion animations and role-scoped actions
 */

import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Command } from 'cmdk'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Zap,
  Key,
  Users,
  Settings,
  Server,
  CheckCircle,
  BookOpen,
  Plus,
  Sparkles,
} from 'lucide-react'
import type { UserRole } from '@/types/domain'

interface CommandAction {
  id: string
  label: string
  shortcut?: string
  keywords?: string[]
  icon: React.ElementType
  onSelect: () => void
  role?: UserRole[] // Restrict to specific roles
}

interface CommandPaletteProps {
  role: UserRole
  agencyId?: string
}

export function CommandPalette({ role: rawRole, agencyId }: CommandPaletteProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  // Normalize role format (handle both 'superadmin' and 'SUPER_ADMIN')
  const normalizeRole = (r: string): UserRole => {
    const upper = r.toUpperCase()
    if (upper.includes('SUPER') || upper.includes('ADMIN')) return 'SUPER_ADMIN'
    return 'AGENCY_OWNER'
  }
  const role = rawRole ? normalizeRole(rawRole) : 'AGENCY_OWNER'

  // Toggle with Cmd+K or Ctrl+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  // Define actions based on role
  const actions = useMemo<CommandAction[]>(() => {
    const commonActions: CommandAction[] = [
      {
        id: 'search',
        label: 'Search tasks...',
        keywords: ['find', 'search', 'task', 'job'],
        icon: Search,
        onSelect: () => {
          navigate('/tasks')
          setOpen(false)
        },
      },
    ]

    const superAdminActions: CommandAction[] = [
      {
        id: 'fireline',
        label: 'Open Fireline',
        shortcut: '⌘ F',
        keywords: ['fireline', 'pipeline', 'orchestrator'],
        icon: Sparkles,
        onSelect: () => {
          navigate('/fireline')
          setOpen(false)
        },
        role: ['SUPER_ADMIN'],
      },
      {
        id: 'mint-key',
        label: 'Mint Requesty Key',
        keywords: ['key', 'requesty', 'mint', 'api'],
        icon: Key,
        onSelect: () => {
          navigate('/keys/mint')
          setOpen(false)
        },
        role: ['SUPER_ADMIN'],
      },
      {
        id: 'agencies',
        label: 'Manage Agencies',
        keywords: ['agency', 'tenant', 'manage'],
        icon: Users,
        onSelect: () => {
          navigate('/agencies')
          setOpen(false)
        },
        role: ['SUPER_ADMIN'],
      },
      {
        id: 'mcp-config',
        label: 'Configure MCP Server',
        keywords: ['mcp', 'server', 'configure'],
        icon: Server,
        onSelect: () => {
          navigate('/mcp')
          setOpen(false)
        },
        role: ['SUPER_ADMIN'],
      },
      {
        id: 'health',
        label: 'Platform Health',
        keywords: ['health', 'monitor', 'status'],
        icon: CheckCircle,
        onSelect: () => {
          navigate('/health')
          setOpen(false)
        },
        role: ['SUPER_ADMIN'],
      },
    ]

    const agencyOwnerActions: CommandAction[] = [
      {
        id: 'mission-control',
        label: 'Mission Control',
        shortcut: '⌘ M',
        keywords: ['mission', 'control', 'dashboard'],
        icon: Sparkles,
        onSelect: () => {
          navigate('/mission-control')
          setOpen(false)
        },
        role: ['AGENCY_OWNER'],
      },
      {
        id: 'technical-ops',
        label: 'Technical Ops',
        keywords: ['technical', 'ops', 'blueprint'],
        icon: Zap,
        onSelect: () => {
          navigate('/technical-ops')
          setOpen(false)
        },
        role: ['AGENCY_OWNER'],
      },
      {
        id: 'create-task',
        label: 'Create Task',
        keywords: ['create', 'task', 'new', 'job'],
        icon: Plus,
        onSelect: () => {
          navigate('/tasks/new')
          setOpen(false)
        },
        role: ['AGENCY_OWNER'],
      },
      {
        id: 'course',
        label: 'View Course Progress',
        keywords: ['course', 'progress', '40', 'steps'],
        icon: BookOpen,
        onSelect: () => {
          navigate('/course')
          setOpen(false)
        },
        role: ['AGENCY_OWNER'],
      },
    ]

    const settingsAction: CommandAction = {
      id: 'settings',
      label: 'Settings',
      keywords: ['settings', 'preferences', 'config'],
      icon: Settings,
      onSelect: () => {
        navigate('/settings')
        setOpen(false)
      },
    }

    // Filter based on role
    const allActions = [
      ...commonActions,
      ...(role === 'SUPER_ADMIN' ? superAdminActions : agencyOwnerActions),
      settingsAction,
    ]

    return allActions.filter((action) => !action.role || action.role.includes(role))
  }, [role, navigate])

  // Filter actions based on search
  const filteredActions = useMemo(() => {
    if (!search) return actions

    const query = search.toLowerCase()
    return actions.filter((action) => {
      const labelMatch = action.label.toLowerCase().includes(query)
      const keywordMatch = action.keywords?.some((kw) => kw.toLowerCase().includes(query))
      return labelMatch || keywordMatch
    })
  }, [actions, search])

  return (
    <>
      {/* Trigger hint - always visible */}
      <div className="fixed bottom-4 right-4 z-50">
        <motion.button
          className="flex items-center gap-2 rounded-lg bg-card px-4 py-2 text-sm shadow-lg surface-steel hover:shadow-xl transition-shadow"
          onClick={() => setOpen(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Search className="h-4 w-4" />
          <span className="hidden sm:inline">Quick Actions</span>
          <kbd className="ml-2 rounded border px-1.5 py-0.5 font-mono text-xs">⌘K</kbd>
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-[9998] bg-background/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />

            {/* Command Dialog */}
            <motion.div
              className="fixed left-1/2 top-[20%] z-[9999] w-full max-w-2xl -translate-x-1/2"
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: 'spring', duration: 0.3 }}
            >
              <Command className="surface-steel rounded-lg shadow-2xl overflow-hidden">
                <div className="flex items-center border-b border-border px-4">
                  <Search className="mr-2 h-5 w-5 shrink-0 opacity-50" />
                  <Command.Input
                    placeholder="Type a command or search..."
                    className="flex h-14 w-full rounded-md bg-transparent py-3 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                    value={search}
                    onValueChange={setSearch}
                    autoFocus
                  />
                </div>

                <Command.List className="max-h-[400px] overflow-y-auto p-2">
                  <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
                    No results found.
                  </Command.Empty>

                  <Command.Group heading="Actions">
                    {filteredActions.map((action) => (
                      <Command.Item
                        key={action.id}
                        value={action.label}
                        onSelect={action.onSelect}
                        className="flex items-center gap-3 rounded-md px-3 py-3 text-sm cursor-pointer transition-colors aria-selected:bg-accent aria-selected:text-accent-foreground outline-none"
                      >
                        <action.icon className="h-4 w-4 shrink-0" />
                        <span className="flex-1">{action.label}</span>
                        {action.shortcut && (
                          <kbd className="ml-auto rounded border px-2 py-0.5 font-mono text-xs">
                            {action.shortcut}
                          </kbd>
                        )}
                      </Command.Item>
                    ))}
                  </Command.Group>
                </Command.List>

                <div className="border-t border-border p-3 text-xs text-muted-foreground">
                  <div className="flex items-center justify-between">
                    <span>Press ESC to close</span>
                    <span className="font-mono">
                      {role === 'SUPER_ADMIN' ? 'SuperAdmin Mode' : 'Agency Owner'}
                    </span>
                  </div>
                </div>
              </Command>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
