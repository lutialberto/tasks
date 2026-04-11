import { TaskTypeCode } from './taskType';

export type DashboardMetricType = 'streak' | 'daysSince' | 'alert';

export interface TaskDashboardConfig {
  metricType: DashboardMetricType;
  windowDays: number; // Cada cuántos días idealmente
  lastCompleted?: string; // Fecha de la última vez completada
  currentStreak?: number; // Racha actual de días consecutivos
}

export default interface Task {
  id: string;
  date: string;
  types: TaskTypeCode[];
  timestamp: number;
  dashboardConfig?: Record<TaskTypeCode, TaskDashboardConfig>;
}
