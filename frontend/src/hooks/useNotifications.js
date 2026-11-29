import { useState, useEffect, useCallback, useRef } from 'react';
import { playNotificationChime } from '../utils/soundUtils';

export function useNotifications(tasks, onSnoozeRemote, soundEnabled) {
  const [notifications, setNotifications] = useState([]);
  const [activeToasts, setActiveToasts] = useState([]);
  const notifiedIdsRef = useRef(new Set());

  const triggerAlert = useCallback(
    (task, customMessage) => {
      const notif = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        taskId: task.id,
        title: task.title,
        message: customMessage || 'Task is due now!',
        timestamp: new Date().toISOString(),
        read: false,
      };

      setNotifications((prev) => [notif, ...prev]);
      setActiveToasts((prev) => [notif, ...prev]);

      if (soundEnabled) {
        playNotificationChime('alert');
      }

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`TaskFlow Pro: ${task.title}`, {
          body: notif.message,
        });
      }
    },
    [soundEnabled]
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      tasks.forEach((task) => {
        if (
          !task.completed &&
          !task.deletedAt &&
          task.dueDate &&
          !notifiedIdsRef.current.has(task.id)
        ) {
          const dueTime = new Date(task.dueDate).getTime();
          if (dueTime <= now) {
            notifiedIdsRef.current.add(task.id);
            triggerAlert(task, 'Scheduled deadline reached.');
          }
        }
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [tasks, triggerAlert]);

  const dismissToast = (id) => {
    setActiveToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const snoozeTask = async (taskId, toastId, minutes = 10) => {
    notifiedIdsRef.current.delete(taskId);
    const snoozedDate = new Date(Date.now() + minutes * 60000).toISOString();
    await onSnoozeRemote(taskId, snoozedDate);
    dismissToast(toastId);
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotifications = () => setNotifications([]);

  const requestBrowserPermission = async () => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      await Notification.requestPermission();
    }
  };

  return {
    notifications,
    activeToasts,
    triggerAlert,
    dismissToast,
    snoozeTask,
    markAllRead,
    clearNotifications,
    requestBrowserPermission,
  };
}
