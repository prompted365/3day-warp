import { ReactNode } from 'react';
import {
  DndContext as DndKitContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useState } from 'react';
import { Task } from '@/types/domain';
import { TaskCard } from '@/components/TaskCard';

interface DndProviderProps {
  children: ReactNode;
  onTaskMove?: (taskId: string, fromStepId: string, toStepId: string) => void;
  tasks: Task[];
}

export function DndProvider({ children, onTaskMove, tasks }: DndProviderProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px threshold before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) {
      setActiveId(null);
      return;
    }

    // Extract task and step IDs from the drag event
    const taskId = active.id as string;
    const fromStepId = active.data.current?.stepId as string;
    const toStepId = over.id as string;

    if (fromStepId && toStepId && fromStepId !== toStepId) {
      onTaskMove?.(taskId, fromStepId, toStepId);
    }

    setActiveId(null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  const activeTask = tasks.find(t => t.id === activeId);

  return (
    <DndKitContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      {children}
      <DragOverlay>
        {activeTask ? (
          <div className="rotate-3 opacity-90 scale-105">
            <TaskCard task={activeTask} />
          </div>
        ) : null}
      </DragOverlay>
    </DndKitContext>
  );
}

interface DroppableStepProps {
  stepId: string;
  children: ReactNode;
}

export function DroppableStep({ stepId, children }: DroppableStepProps) {
  return (
    <SortableContext
      id={stepId}
      items={[stepId]}
      strategy={verticalListSortingStrategy}
    >
      {children}
    </SortableContext>
  );
}
