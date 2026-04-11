import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import Task from '../models/task';
import { useStorage } from './useStorage';
import { generateCalendarData } from '../utils/calendarUtils';
import { TaskTypeCode } from '../models/taskType';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [calendarData, setCalendarData] = useState({});
  const { loadTasks, saveTasks } = useStorage();

  // Cargar tareas al iniciar
  useEffect(() => {
    const initializeTasks = async () => {
      const loadedTasks = await loadTasks();
      setTasks(loadedTasks);
    };
    initializeTasks();
  }, []);

  // Actualizar datos del calendario cuando cambian las tareas
  useEffect(() => {
    setCalendarData(generateCalendarData(tasks));
  }, [tasks]);

  const saveTasksForDate = useCallback(async (date: string, taskTypes: TaskTypeCode[]) => {
    if (taskTypes.length === 0) {
      Alert.alert('Error', 'Selecciona al menos un tipo de tarea');
      return false;
    }

    // Eliminar todas las tareas existentes para esta fecha
    const tasksWithoutThisDate = tasks.filter(task => task.date !== date);

    // Crear una tarea individual por cada tipo seleccionado
    const newTasks: Task[] = taskTypes.map(taskType => ({
      id: `${Date.now()}-${taskType}`,
      date,
      types: [taskType], // Una tarea por tipo
      timestamp: Date.now()
    }));

    // Combinar las tareas de otros días con las nuevas tareas de este día
    const updatedTasks = [...tasksWithoutThisDate, ...newTasks];
    await saveTasks(updatedTasks);
    setTasks(updatedTasks);
    Alert.alert('Éxito', `${taskTypes.length} tarea${taskTypes.length > 1 ? 's' : ''} registrada${taskTypes.length > 1 ? 's' : ''} correctamente`);
    return true;
  }, [tasks, saveTasks]);

  const getTasksForDate = useCallback((date: string): Task[] => {
    return tasks.filter(task => task.date === date);
  }, [tasks]);

  return {
    tasks,
    calendarData,
    saveTasksForDate,
    getTasksForDate
  };
};