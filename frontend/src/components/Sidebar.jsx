import React, { useState } from 'react';
import {
  CheckSquare,
  Calendar,
  Clock,
  LayoutGrid,
  BarChart3,
  Trash2,
  Plus,
  Folder,
  LogOut,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({
  activeView,
  setActiveView,
  lists,
  onAddList,
  counts,
  onOpenAdmin,
}) {
  const { user, isAdmin, logout } = useAuth();
  const [newListName, setNewListName] = useState('');
  const [newListColor, setNewListColor] = useState('#6366f1');
  const [showAddList, setShowAddList] = useState(false);

  const navItems = [
    { id: 'all', label: 'All Tasks', icon: CheckSquare, count: counts.all },
    { id: 'today', label: 'Today & Overdue', icon: Clock, count: counts.today },
    { id: 'upcoming', label: 'Upcoming', icon: Calendar, count: counts.upcoming },
    { id: 'kanban', label: 'Kanban Board', icon: LayoutGrid, count: counts.all },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'trash', label: 'Trash Bin', icon: Trash2, count: counts.trash },
  ];

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    await onAddList({ name: newListName.trim(), color: newListColor });
    setNewListName('');
    setShowAddList(false);
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="w-64 shrink-0 border-r border-slate-800 bg-slate-900/60 flex flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center gap-2.5 px-2">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/30">
            TF
          </div>
          <div>
            <h1 className="font-bold text-slate-100 leading-tight">TaskFlow Pro</h1>
            <p className="text-[11px] text-slate-400">PostgreSQL + Redis</p>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {typeof item.count === 'number' && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Project Lists
            </span>
            <button
              onClick={() => setShowAddList(!showAddList)}
              className="text-slate-400 hover:text-indigo-400 p-1 rounded"
              title="Add custom list"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {showAddList && (
            <form onSubmit={handleCreateList} className="mb-3 p-2 bg-slate-800/80 rounded-lg space-y-2">
              <input
                type="text"
                placeholder="List name..."
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <div className="flex items-center justify-between">
                <input
                  type="color"
                  value={newListColor}
                  onChange={(e) => setNewListColor(e.target.value)}
                  className="h-6 w-8 bg-transparent border-0 cursor-pointer"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="space-y-1">
            {lists.map((list) => {
              const viewKey = `list:${list.id}`;
              const active = activeView === viewKey;
              return (
                <button
                  key={list.id}
                  onClick={() => setActiveView(viewKey)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition ${
                    active
                      ? 'bg-slate-800 text-slate-100 font-medium'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: list.color }}
                    />
                    <span className="truncate">{list.name}</span>
                  </span>
                  <Folder className="w-3.5 h-3.5 opacity-40" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-full bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-semibold text-slate-100 truncate">{user?.name}</p>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                {user?.role}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pt-2 border-t border-slate-700/60">
          {isAdmin && (
            <button
              onClick={onOpenAdmin}
              className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-[11px] font-medium transition"
            >
              <ShieldAlert className="w-3 h-3" /> Admin
            </button>
          )}
          <button
            onClick={logout}
            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-[11px] font-medium transition"
          >
            <LogOut className="w-3 h-3" /> Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}
