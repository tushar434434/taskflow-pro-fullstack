import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Trash2,
  RotateCcw,
  Repeat,
  ChevronDown,
  ChevronRight,
  BellRing,
} from 'lucide-react';
import { PRIORITIES } from '../constants/initialData';
import { formatDueDate, isOverdue } from '../utils/dateUtils';

export default function TaskListView({
  tasks,
  lists,
  isTrashView,
  onToggleTask,
  onToggleSubtask,
  onEditTask,
  onDeleteTask,
  onRestoreTask,
  onPermanentDelete,
  onTestReminder,
}) {
  const [expandedIds, setExpandedIds] = useState({});

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getList = (listId) => lists.find((l) => l.id === listId);

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
        <p className="text-slate-300 font-medium">No tasks in this view</p>
        <p className="text-xs text-slate-500 mt-1">
          Create a new task or adjust your active filters.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {tasks.map((task) => {
        const priority = PRIORITIES[task.priority] || PRIORITIES.medium;
        const list = getList(task.listId);
        const overdue = isOverdue(task);
        const hasSubtasks = task.subtasks && task.subtasks.length > 0;
        const expanded = !!expandedIds[task.id];
        const completedSubs = hasSubtasks
          ? task.subtasks.filter((s) => s.completed).length
          : 0;

        return (
          <div
            key={task.id}
            className={`group rounded-xl border transition p-3.5 ${
              task.completed
                ? 'bg-slate-900/30 border-slate-800/70 opacity-70'
                : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                {!isTrashView && (
                  <button
                    onClick={() => onToggleTask(task)}
                    className="mt-0.5 text-slate-400 hover:text-indigo-400 transition shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`font-medium text-sm ${
                        task.completed ? 'line-through text-slate-500' : 'text-slate-100'
                      }`}
                    >
                      {task.title}
                    </span>

                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${priority.color}`}
                    >
                      {priority.label}
                    </span>

                    {list && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: list.color }}
                        />
                        {list.name}
                      </span>
                    )}

                    {task.recurrence && task.recurrence !== 'none' && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                        <Repeat className="w-3 h-3" />
                        {task.recurrence}
                      </span>
                    )}
                  </div>

                  {task.description && (
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {task.description}
                    </p>
                  )}

                  <div className="flex items-center gap-3 mt-2 flex-wrap text-xs">
                    {task.dueDate && (
                      <span
                        className={`inline-flex items-center gap-1 ${
                          overdue ? 'text-rose-400 font-medium' : 'text-slate-400'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        {formatDueDate(task.dueDate)}
                        {overdue && ' (Overdue)'}
                      </span>
                    )}

                    {hasSubtasks && (
                      <button
                        onClick={() => toggleExpand(task.id)}
                        className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200"
                      >
                        {expanded ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                        Subtasks ({completedSubs}/{task.subtasks.length})
                      </button>
                    )}

                    {task.tags?.map((tag) => (
                      <span key={tag} className="text-slate-500">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                {isTrashView ? (
                  <>
                    <button
                      onClick={() => onRestoreTask(task.id)}
                      className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/10"
                      title="Restore task"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onPermanentDelete(task.id)}
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                      title="Delete permanently"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => onTestReminder(task)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800"
                      title="Trigger reminder alert"
                    >
                      <BellRing className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEditTask(task)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800"
                      title="Edit task"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteTask(task.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                      title="Move to trash"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {hasSubtasks && expanded && (
              <div className="mt-3 pl-8 space-y-1.5 border-t border-slate-800/80 pt-2.5">
                {task.subtasks.map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => onToggleSubtask(task.id, sub.id)}
                    className="flex items-center gap-2 text-xs text-slate-300 hover:text-white w-full text-left"
                  >
                    {sub.completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                    <span className={sub.completed ? 'line-through text-slate-500' : ''}>
                      {sub.title}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
