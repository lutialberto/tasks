import AsyncStorage from '@react-native-async-storage/async-storage';
import Task from '../models/task';

export const useStorage = () => {
  const loadTasks = async (): Promise<Task[]> => {
    try {
      const savedTasks = await AsyncStorage.getItem('dailyTasks');
      return savedTasks ? JSON.parse(savedTasks) : [];
    } catch (error) {
      console.error('Error loading tasks:', error);
      return [];
    }
  };

  const saveTasks = async (tasks: Task[]): Promise<void> => {
    try {
      await AsyncStorage.setItem('dailyTasks', JSON.stringify(tasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  };

  return { loadTasks, saveTasks };
};