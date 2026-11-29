import React from 'react';
import { PRIORITIES } from '../constants/initialData';
import { formatDueDate } from '../utils/dateUtils';
import { Clock, Edit3 } from 'lucide-react';

const COLUMNS = [
  { id: 'todo', title: 'To Do', accent: 'border-slate-700' },
  { id: 'in_progress', title: 'In Progress', accent: 'border-indigo-500/50' },
  { id: 'done', title: 'Completed', accent: 'border-emerald-500/50' },
];

export default function KanbanBoard({ tasks, onMoveTaskStatus, onEditTask }) {
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) onMoveTaskStatus(taskId, status);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) =>
          col.id === 'done'
            ? t.completed
            : !t.completed && (t.status || 'todo') === col.id
        );

        return (
          <div
            key={col.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`rounded-2xl bg-slate-900/50 border-t-2 ${col.accent} border border-slate-800 p-3.5 min-h-[460px] flex flex-col`}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-sm font-semibold text-slate-200">{col.title}</h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                {colTasks.length}
              </span>
            </div>

            <div className="space-y-2.5 flex-1">
              {colTasks.map((task) => {
                const priority = PRIORITIES[task.priority] || PRIORITIES.medium;
                return (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 cursor-grab active:cursor-grabbing shadow-sm transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${priority.color}`}
                      >
                        {priority.label}
                      </span>
                      <button
                        onClick={() => onEditTask(task)}
                        className="text-slate-500 hover:text-slate-300"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-medium text-slate-100 mt-2">
                      {task.title}
                    </p>
                    {task.dueDate && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-2">
                        <Clock className="w-3 h-3" />
                        {formatDueDate(task.dueDate)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
