import { TaskTypeCode } from './taskType';

export type DashboardMetricType = 'streak' | 'daysSince' | 'alert' | 'rangeWindow';

export interface RangeWindowConfig {
  periodType: 'monthly' | 'weekly' | 'quarterly' | 'yearly';
  periodLength?: number; // Para personalizar: ej. cada 2 meses
  startDay: number; // Día del período donde empieza el rango
  endDay: number;   // Día del período donde termina el rango
  skipWeekends?: boolean;
  skipDays?: number[]; // Días del mes a saltar
}

export interface TaskDashboardConfig {
  metricType: DashboardMetricType;
  windowDays: number; // Cada cuántos días idealmente
  rangeConfig?: RangeWindowConfig; // Configuración para rangeWindow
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
