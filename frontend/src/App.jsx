import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus,
  Search,
  Bell,
  Volume2,
  VolumeX,
  Zap,
  Sun,
  Coffee,
  CheckCircle2,
  Clock,
  Sparkles,
  ListTodo,
} from 'lucide-react';
import { PRIORITIES } from './constants/initialData';
import { apiRequest } from './api/apiClient';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';
import { useNotifications } from './hooks/useNotifications';
import { isDueToday, isOverdue } from './utils/dateUtils';
import AuthScreen from './components/AuthScreen';
import AdminPanelModal from './components/AdminPanelModal';
import Sidebar from './components/Sidebar';
import TaskListView from './components/TaskListView';
import KanbanBoard from './components/KanbanBoard';
import TaskModal from './components/TaskModal';
import NotificationCenter from './components/NotificationCenter';
import PomodoroTimer from './components/PomodoroTimer';
import AnalyticsView from './components/AnalyticsView';

export default function App() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-sm font-medium">
        Preparing your studio workspace...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return <AuthenticatedWorkspace key={user.id} user={user} />;
}

function AuthenticatedWorkspace({ user }) {
  const { theme, toggleTheme } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [lists, setLists] = useState([]);
  const [cacheBadge, setCacheBadge] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [activeView, setActiveView] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const fetchWorkspaceData = useCallback(async () => {
    try {
      const [tasksRes, listsRes] = await Promise.all([
        apiRequest('/tasks'),
        apiRequest('/lists'),
      ]);
      setTasks(tasksRes.data.tasks || []);
      setLists(listsRes.data.lists || []);
      if (tasksRes.cacheStatus) setCacheBadge(tasksRes.cacheStatus);
    } catch (err) {
      console.error('Failed loading workspace data:', err);
    }
  }, []);

  useEffect(() => {
    fetchWorkspaceData();
  }, [fetchWorkspaceData]);

  const handleSnoozeRemote = async (taskId, isoDueDate) => {
    await apiRequest(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ dueDate: isoDueDate }),
    });
    await fetchWorkspaceData();
  };

  const {
    notifications,
    activeToasts,
    triggerAlert,
    dismissToast,
    snoozeTask,
    markAllRead,
    clearNotifications,
    requestBrowserPermission,
  } = useNotifications(tasks, handleSnoozeRemote, soundEnabled);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const counts = useMemo(() => {
    const active = tasks.filter((t) => !t.deletedAt);
    const completed = active.filter((t) => t.completed).length;
    return {
      all: active.length,
      completed,
      rate: active.length ? Math.round((completed / active.length) * 100) : 0,
      today: active.filter((t) => !t.completed && (isDueToday(t) || isOverdue(t))).length,
      upcoming: active.filter((t) => !t.completed && t.dueDate && !isOverdue(t)).length,
      trash: tasks.filter((t) => !!t.deletedAt).length,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (activeView === 'trash') return !!task.deletedAt;
        if (task.deletedAt) return false;

        if (activeView === 'today' && !(isDueToday(task) || isOverdue(task))) return false;
        if (activeView === 'upcoming' && (!task.dueDate || isOverdue(task))) return false;
        if (activeView.startsWith('list:')) {
          const targetListId = activeView.split(':')[1];
          if (task.listId !== targetListId) return false;
        }

        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const inTitle = task.title.toLowerCase().includes(q);
          const inDesc = (task.description || '').toLowerCase().includes(q);
          const inTags = (task.tags || []).some((tag) => tag.toLowerCase().includes(q));
          if (!inTitle && !inDesc && !inTags) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (PRIORITIES[b.priority]?.weight || 0) - (PRIORITIES[a.priority]?.weight || 0);
      });
  }, [tasks, activeView, priorityFilter, searchQuery]);

  const handleAddList = async (listData) => {
    await apiRequest('/lists', {
      method: 'POST',
      body: JSON.stringify(listData),
    });
    await fetchWorkspaceData();
  };

  const handleSaveTask = async (taskData) => {
    if (taskData.id) {
      await apiRequest(`/tasks/${taskData.id}`, {
        method: 'PATCH',
        body: JSON.stringify(taskData),
      });
    } else {
      await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskData),
      });
    }
    setEditingTask(null);
    await fetchWorkspaceData();
  };

  const handleToggleTask = async (task) => {
    const nowCompleted = !task.completed;
    await apiRequest(`/tasks/${task.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        completed: nowCompleted,
        status: nowCompleted ? 'done' : 'todo',
      }),
    });
    await fetchWorkspaceData();
  };

  const handleToggleSubtask = async (taskId, subtaskId) => {
    await apiRequest(`/tasks/${taskId}/subtasks/${subtaskId}/toggle`, {
      method: 'PATCH',
    });
    await fetchWorkspaceData();
  };

  const handleMoveTaskStatus = async (taskId, status) => {
    await apiRequest(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, completed: status === 'done' }),
    });
    await fetchWorkspaceData();
  };

  const handleSoftDelete = async (taskId) => {
    await apiRequest(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ deletedAt: new Date().toISOString() }),
    });
    await fetchWorkspaceData();
  };

  const handleRestore = async (taskId) => {
    await apiRequest(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ deletedAt: null }),
    });
    await fetchWorkspaceData();
  };

  const handlePermanentDelete = async (taskId) => {
    await apiRequest(`/tasks/${taskId}`, { method: 'DELETE' });
    await fetchWorkspaceData();
  };

  const handleCompleteFromToast = async (taskId, toastId) => {
    const target = tasks.find((t) => t.id === taskId);
    if (target && !target.completed) {
      await handleToggleTask(target);
    }
    dismissToast(toastId);
  };

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    []
  );

  const viewHeading = activeView.startsWith('list:')
    ? lists.find((l) => l.id === activeView.split(':')[1])?.name || 'Project List'
    : activeView === 'all'
    ? 'All Workspace Tasks'
    : activeView === 'today'
    ? 'Today & Priority Queue'
    : activeView.replace('_', ' ');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        lists={lists}
        onAddList={handleAddList}
        counts={counts}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-8 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 flex-1 min-w-[240px] max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks, tags, or notes..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 shadow-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {cacheBadge && (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold border bg-slate-900 text-slate-300 border-slate-800 shadow-sm"
                title="Redis Cache Status"
              >
                <Zap className="w-3.5 h-3.5 text-indigo-400" /> Cache: {cacheBadge}
              </span>
            )}

            <PomodoroTimer soundEnabled={soundEnabled} />

            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:border-indigo-500 shadow-sm"
              title={theme === 'cream' ? 'Switch to Espresso Dark' : 'Switch to Warm Cream'}
            >
              {theme === 'cream' ? (
                <Coffee className="w-4 h-4 text-indigo-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" />
              )}
            </button>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:border-indigo-500 shadow-sm"
              title={soundEnabled ? 'Mute alert sounds' : 'Unmute alert sounds'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setIsNotifOpen(true)}
              className="relative p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:border-indigo-500 shadow-sm"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setEditingTask(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-sm"
            >
              <Plus className="w-4 h-4" /> New Task
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <div className="px-8 py-7 max-w-6xl w-full mx-auto flex-1 overflow-y-auto space-y-7 animate-panel">
          {/* Executive Welcome & KPI Overview Strip */}
          {activeView !== 'trash' && (
            <section className="rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                  {todayFormatted}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">
                  {greeting}, {user?.name?.split(' ')[0] || 'Creator'}
                </h1>
                <p className="text-xs text-slate-400">
                  Stay focused on high-leverage tasks. You have{' '}
                  <span className="font-semibold text-slate-200">{counts.today} items</span>{' '}
                  requiring attention today.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
                <div className="px-4 py-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <ListTodo className="w-3.5 h-3.5 text-indigo-400" /> Active
                  </div>
                  <p className="text-xl font-display font-bold text-slate-100 mt-1">
                    {counts.all - counts.completed}
                  </p>
                </div>

                <div className="px-4 py-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-amber-400" /> Due Today
                  </div>
                  <p className="text-xl font-display font-bold text-slate-100 mt-1">
                    {counts.today}
                  </p>
                </div>

                <div className="px-4 py-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Progress
                  </div>
                  <p className="text-xl font-display font-bold text-slate-100 mt-1">
                    {counts.rate}%
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Section Header & Priority Filter Pills */}
          {activeView !== 'analytics' && activeView !== 'trash' && (
            <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-800 pb-3.5">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                <h2 className="text-xl font-bold text-slate-100 capitalize">
                  {viewHeading}
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                  {filteredTasks.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {['all', 'urgent', 'high', 'medium', 'low'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setPriorityFilter(p)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize ${
                      priorityFilter === p
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-100 border border-slate-800'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeView === 'analytics' ? (
            <AnalyticsView tasks={tasks} />
          ) : activeView === 'kanban' ? (
            <KanbanBoard
              tasks={filteredTasks}
              onMoveTaskStatus={handleMoveTaskStatus}
              onEditTask={(task) => {
                setEditingTask(task);
                setIsModalOpen(true);
              }}
            />
          ) : (
            <TaskListView
              tasks={filteredTasks}
              lists={lists}
              isTrashView={activeView === 'trash'}
              onToggleTask={handleToggleTask}
              onToggleSubtask={handleToggleSubtask}
              onEditTask={(task) => {
                setEditingTask(task);
                setIsModalOpen(true);
              }}
              onDeleteTask={handleSoftDelete}
              onRestoreTask={handleRestore}
              onPermanentDelete={handlePermanentDelete}
              onTestReminder={(task) => triggerAlert(task, 'Manual reminder test triggered.')}
            />
          )}
        </div>
      </main>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        editingTask={editingTask}
        lists={lists}
      />

      <NotificationCenter
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
        notifications={notifications}
        activeToasts={activeToasts}
        onDismissToast={dismissToast}
        onSnoozeTask={snoozeTask}
        onCompleteFromToast={handleCompleteFromToast}
        onMarkAllRead={markAllRead}
        onClearAll={clearNotifications}
        onEnablePush={requestBrowserPermission}
      />

      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />
    </div>
  );
}
