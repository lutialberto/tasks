import AsyncStorage from '@react-native-async-storage/async-storage';
import Task, { TaskDashboardConfig } from '../models/task';
import { TaskTypeCode } from '../models/taskType';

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

  const loadDashboardConfigs = async (): Promise<Record<string, TaskDashboardConfig>> => {
    try {
      const savedConfigs = await AsyncStorage.getItem('dashboardConfigs');
      return savedConfigs ? JSON.parse(savedConfigs) : {};
    } catch (error) {
      console.error('Error loading dashboard configs:', error);
      return {};
    }
  };

  const saveDashboardConfigs = async (configs: Record<string, TaskDashboardConfig>): Promise<void> => {
    try {
      await AsyncStorage.setItem('dashboardConfigs', JSON.stringify(configs));
    } catch (error) {
      console.error('Error saving dashboard configs:', error);
    }
  };

  return { 
    loadTasks, 
    saveTasks, 
    loadDashboardConfigs, 
    saveDashboardConfigs 
  };
};