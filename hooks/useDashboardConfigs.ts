import { useState, useEffect, useCallback, useRef } from 'react';
import { TaskTypeCode } from '../models/taskType';
import { TaskDashboardConfig } from '../models/task';
import Task from '../models/task';
import { useStorage } from './useStorage';

export const useDashboardConfigs = (tasks: Task[]) => {
  const [dashboardConfigs, setDashboardConfigs] = useState<Record<string, TaskDashboardConfig>>({});
  const { loadDashboardConfigs, saveDashboardConfigs } = useStorage();
  const dashboardConfigsRef = useRef(dashboardConfigs);
  
  // Mantener referencia actualizada
  useEffect(() => {
    dashboardConfigsRef.current = dashboardConfigs;
  }, [dashboardConfigs]);

  const calculateStreakForTask = useCallback((taskType: TaskTypeCode): { lastCompleted: string | undefined; currentStreak: number } => {
    // Obtener todas las fechas donde se completó esta tarea específica
    const completedDates = tasks
      .filter(task => task.types.includes(taskType))
      .map(task => task.date)
      .sort((a, b) => b.localeCompare(a)); // Ordenar de más reciente a más antigua

    if (completedDates.length === 0) {
      return { lastCompleted: undefined, currentStreak: 0 };
    }

    const mostRecentDate = completedDates[0];
    let consecutiveDays = 0;
    let checkDate = mostRecentDate; // Empezar desde la fecha más reciente

    // Contar días consecutivos hacia atrás desde la fecha más reciente
    for (let i = 0; i < 365; i++) { // Límite de verificación para evitar loops infinitos
      if (completedDates.includes(checkDate)) {
        consecutiveDays++;
      } else {
        // Si encontramos un día sin completar, se rompe la racha
        break;
      }
      
      // Retroceder un día
      const date = new Date(checkDate);
      date.setDate(date.getDate() - 1);
      checkDate = date.toISOString().split('T')[0];
    }

    return { lastCompleted: mostRecentDate, currentStreak: consecutiveDays };
  }, [tasks]);

  // Recalcular automáticamente las rachas cuando cambien las tareas
  useEffect(() => {
    const currentConfigs = dashboardConfigsRef.current;
    if (Object.keys(currentConfigs).length === 0) return; // No hacer nada si no hay configs

    const recalculateStreaks = async () => {
      let hasChanges = false;
      const updatedConfigs = { ...currentConfigs };

      Object.entries(currentConfigs).forEach(([taskTypeCode, config]) => {
        const taskType = taskTypeCode as TaskTypeCode;
        
        if (config.metricType === 'streak') {
          const { lastCompleted, currentStreak } = calculateStreakForTask(taskType);
          
          if (config.lastCompleted !== lastCompleted || config.currentStreak !== currentStreak) {
            updatedConfigs[taskType] = {
              ...config,
              lastCompleted,
              currentStreak
            };
            hasChanges = true;
          }
        } else {
          // Para otros tipos, solo actualizar lastCompleted si hay tareas
          const taskDates = tasks
            .filter(task => task.types.includes(taskType))
            .map(task => task.date)
            .sort((a, b) => b.localeCompare(a));
          
          const mostRecentDate = taskDates.length > 0 ? taskDates[0] : undefined;
          
          if (config.lastCompleted !== mostRecentDate) {
            updatedConfigs[taskType] = {
              ...config,
              lastCompleted: mostRecentDate
            };
            hasChanges = true;
          }
        }
      });

      if (hasChanges) {
        setDashboardConfigs(updatedConfigs);
        await saveDashboardConfigs(updatedConfigs);
      }
    };

    recalculateStreaks();
  }, [tasks, calculateStreakForTask, saveDashboardConfigs]); // Dependencias correctas

  // Cargar configuraciones al iniciar
  useEffect(() => {
    const initializeConfigs = async () => {
      const loadedConfigs = await loadDashboardConfigs();
      setDashboardConfigs(loadedConfigs);
    };
    initializeConfigs();
  }, []);

  const saveConfig = useCallback(async (taskType: TaskTypeCode, config: TaskDashboardConfig) => {
    const updatedConfigs = {
      ...dashboardConfigs,
      [taskType]: config,
    };
    setDashboardConfigs(updatedConfigs);
    await saveDashboardConfigs(updatedConfigs);
  }, [dashboardConfigs, saveDashboardConfigs]);

  const deleteConfig = useCallback(async (taskType: TaskTypeCode) => {
    const updatedConfigs = { ...dashboardConfigs };
    delete updatedConfigs[taskType];
    setDashboardConfigs(updatedConfigs);
    await saveDashboardConfigs(updatedConfigs);
  }, [dashboardConfigs, saveDashboardConfigs]);

  // Método manual para forzar recálculo (opcional, principalmente para el recálculo automático)
  const updateLastCompleted = useCallback(async (taskTypes: TaskTypeCode[], completedDate: string) => {
    // Este método ahora es redundante porque el useEffect se encarga automáticamente
    // Pero lo mantenemos por compatibilidad. El recálculo real se hace en useEffect.
  }, []);

  return {
    dashboardConfigs,
    saveConfig,
    deleteConfig,
    updateLastCompleted,
  };
};