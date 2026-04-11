import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaskTypeCode } from '../models/taskType';
import { DashboardMetricType, TaskDashboardConfig } from '../models/task';
import Task from '../models/task';
import TASK_TYPES from '../models/taskType';
import { getCurrentDate, daysBetweenDates } from '../utils/dateUtils';
import { calculateRangeInfo, formatRangeMessage } from '../utils/rangeWindowUtils';

interface DashboardViewProps {
  dashboardConfigs: Record<string, TaskDashboardConfig>;
  tasks: Task[]; // Agregar tareas para poder acceder a todas las fechas
  onConfigureTask: (taskType: TaskTypeCode) => void;
  onAddTask: () => void;
}

export default function DashboardView({ dashboardConfigs, tasks, onConfigureTask, onAddTask }: DashboardViewProps) {
  const currentDate = getCurrentDate();

  // Función auxiliar para obtener todas las fechas de tareas de un tipo específico
  const getTaskDatesForType = (taskType: TaskTypeCode): string[] => {
    return tasks
      .filter(task => task.types.includes(taskType))
      .map(task => task.date)
      .sort((a, b) => a.localeCompare(b)); // Ordenar cronológicamente
  };

  const calculateMetric = (config: TaskDashboardConfig, taskTypeCode: string): { value: number; status: 'good' | 'warning' | 'alert'; messageType: 'normal' | 'today' | 'never' | 'range' } => {
    if (!config.lastCompleted && config.metricType !== 'rangeWindow') {
      return { value: 0, status: 'alert', messageType: 'never' };
    }

    // Manejo especial para rangeWindow
    if (config.metricType === 'rangeWindow' && config.rangeConfig) {
      const taskDates = getTaskDatesForType(taskTypeCode as TaskTypeCode);
      const rangeInfo = calculateRangeInfo(config.rangeConfig, taskDates, currentDate);
      
      let status: 'good' | 'warning' | 'alert';
      switch (rangeInfo.status) {
        case 'completed':
          status = 'good';
          break;
        case 'completedOutOfRange':
          status = 'warning'; // Amarillo para indicar que se hizo fuera del rango
          break;
        case 'available':
          status = 'good';
          break;
        case 'warning':
          status = 'warning';
          break;
        case 'alert':
          status = 'alert';
          break;
        case 'waiting':
        default:
          status = 'good';
          break;
      }
      
      return {
        value: rangeInfo.daysLeft,
        status,
        messageType: 'range'
      };
    }

    if (!config.lastCompleted) {
      return { value: 0, status: 'alert', messageType: 'never' };
    }

    const daysSinceCompleted = daysBetweenDates(config.lastCompleted, currentDate);

    // Detectar si se hizo hoy
    if (daysSinceCompleted === 0) {
      switch (config.metricType) {
        case 'streak':
          const savedStreak = config.currentStreak || 0;
          return { 
            value: savedStreak, 
            status: 'good',
            messageType: 'today'
          };
        case 'daysSince':
        case 'alert':
          return { 
            value: 0, 
            status: 'good',
            messageType: 'today'
          };
      }
    }

    // Lógica normal para otros días
    switch (config.metricType) {
      case 'streak':
        // Para streak: verificar si la racha sigue vigente
        const savedStreak = config.currentStreak || 0;
        
        // Si la racha está rota (más de 1 día sin hacer), mostrar 0
        if (daysSinceCompleted > 1) {
          return { 
            value: 0, 
            status: 'alert',
            messageType: 'normal'
          };
        }
        
        // Si la racha está vigente, mostrar el valor guardado
        return { 
          value: savedStreak, 
          status: savedStreak > 0 ? 'good' : 'alert',
          messageType: 'normal'
        };

      case 'daysSince':
        // Para daysSince: solo informa días transcurridos, sin evaluación
        return { 
          value: daysSinceCompleted, 
          status: 'good',
          messageType: 'normal'
        };

      case 'alert':
        // Para alert: ventana es cada cuántos días se espera hacer
        // Prioriza visibilidad cuando estás cerca de romper la ventana
        return { 
          value: daysSinceCompleted, 
          status: daysSinceCompleted < config.windowDays - 1 ? 'good' : 
                  daysSinceCompleted < config.windowDays ? 'warning' : 'alert',
          messageType: 'normal'
        };

      default:
        return { value: 0, status: 'alert', messageType: 'normal' };
    }
  };

  const getMetricText = (config: TaskDashboardConfig, metric: { value: number; status: string; messageType: string }, taskTypeCode: string): string => {
    // Casos especiales para rangeWindow
    if (metric.messageType === 'range' && config.rangeConfig) {
      const taskDates = getTaskDatesForType(taskTypeCode as TaskTypeCode);
      const rangeInfo = calculateRangeInfo(config.rangeConfig, taskDates, currentDate);
      return formatRangeMessage(config.rangeConfig, rangeInfo);
    }
    
    // Casos especiales para "hecho hoy" y "nunca"
    if (metric.messageType === 'today') {
      switch (config.metricType) {
        case 'daysSince':
          return 'Hoy';
        case 'alert':
          return `Ventana reiniciada`;
        case 'streak':
          return 'Hecho hoy';
        default:
          return 'Hecho hoy';
      }
    }
    
    if (metric.messageType === 'never') {
      return '';
    }

    // Lógica normal para otros casos
    switch (config.metricType) {
      case 'streak':
        return `${metric.value} día${metric.value !== 1 ? 's' : ''}`;
      case 'daysSince':
        return `${metric.value} día${metric.value !== 1 ? 's' : ''} sin hacer`;
      case 'alert':
        const daysLeft = config.windowDays - metric.value;
        if (daysLeft <= 0) {
          const daysOver = Math.abs(daysLeft);
          return daysOver === 0 ? 'Ventana rota hoy' : `Rota hace ${daysOver} día${daysOver !== 1 ? 's' : ''}`;
        }
        if (daysLeft === 1) {
          return 'Último día';
        }
        return `${daysLeft} día${daysLeft !== 1 ? 's' : ''} restantes`;
      default:
        return '';
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'good':
        return '#34C759';
      case 'warning':
        return '#FF9500';
      case 'alert':
        return '#FF3B30';
      default:
        return '#8E8E93';
    }
  };

  const getAlertBorderStyle = (config: TaskDashboardConfig, taskTypeCode: string) => {
    if (config.metricType === 'alert' && config.lastCompleted) {
      const daysSinceCompleted = daysBetweenDates(config.lastCompleted, currentDate);
      const daysLeft = config.windowDays - daysSinceCompleted;

      if (daysLeft <= 0) {
        // Fuera de ventana (rota) - Rojo intenso
        return {
          borderColor: '#FF3B30',
          borderWidth: 2,
        };
      } else if (daysLeft === 1) {
        // Último día - Naranja urgente
        return {
          borderColor: '#FF9500',
          borderWidth: 2,
        };
      } else if (daysLeft === 2) {
        // Día anterior - Amarillo precaución
        return {
          borderColor: '#FFD60A',
          borderWidth: 2,
        };
      }
    }

    if (config.metricType === 'rangeWindow' && config.rangeConfig) {
      const taskDates = getTaskDatesForType(taskTypeCode as TaskTypeCode);
      const rangeInfo = calculateRangeInfo(config.rangeConfig, taskDates, currentDate);
      
      switch (rangeInfo.status) {
        case 'alert':
          // Período vencido - Rojo intenso
          return {
            borderColor: '#FF3B30',
            borderWidth: 2,
          };
        case 'warning':
          // Quedan pocos días - Naranja urgente
          return {
            borderColor: '#FF9500',
            borderWidth: 2,
          };
        case 'available':
          // Disponible - Verde suave
          return {
            borderColor: '#34C759',
            borderWidth: 2,
          };
        case 'completed':
          // Completado - Verde más intenso
          return {
            borderColor: '#28a745',
            borderWidth: 2,
          };
        case 'completedOutOfRange':
          // Completado fuera de rango - Amarillo de advertencia
          return {
            borderColor: '#FFD60A',
            borderWidth: 2,
          };
        case 'waiting':
        default:
          // Esperando - Sin borde especial
          return {};
      }
    }

    return {};
  };

  const configuredTasks = Object.entries(dashboardConfigs);

  // Agrupar tareas por tipo de métrica
  const groupedTasks = {
    alert: configuredTasks
      .filter(([_, config]) => config.metricType === 'alert')
      .reduce((result: [string, any][], task) => {
        const [taskTypeCode, config] = task;
        
        // Separar tareas nunca hechas
        if (!config.lastCompleted) {
          return result;
        }
        
        // Ordenar el resto por urgencia
        const daysSinceCompleted = daysBetweenDates(config.lastCompleted, currentDate);
        const daysLeft = config.windowDays - daysSinceCompleted;
        
        // Insertar en orden según días restantes (menor = más urgente)
        const insertIndex = result.findIndex(([_, otherConfig]) => {
          if (!otherConfig.lastCompleted) return false;
          const otherDaysSince = daysBetweenDates(otherConfig.lastCompleted, currentDate);
          const otherDaysLeft = otherConfig.windowDays - otherDaysSince;
          return daysLeft < otherDaysLeft;
        });
        
        if (insertIndex === -1) {
          result.push(task);
        } else {
          result.splice(insertIndex, 0, task);
        }
        
        return result;
      }, [])
      .concat(
        // Agregar las nunca hechas al final
        configuredTasks.filter(([_, config]) => 
          config.metricType === 'alert' && !config.lastCompleted
        )
      ),
    rangeWindow: configuredTasks
      .filter(([_, config]) => config.metricType === 'rangeWindow')
      .sort(([taskTypeCodeA, configA], [taskTypeCodeB, configB]) => {
        // Ordenar por estado: alert > warning > available > waiting > completed
        if (!configA.rangeConfig || !configB.rangeConfig) return 0;
        
        const taskDatesA = getTaskDatesForType(taskTypeCodeA as TaskTypeCode);
        const taskDatesB = getTaskDatesForType(taskTypeCodeB as TaskTypeCode);
        const rangeInfoA = calculateRangeInfo(configA.rangeConfig, taskDatesA, currentDate);
        const rangeInfoB = calculateRangeInfo(configB.rangeConfig, taskDatesB, currentDate);
        
        const statusOrder = { alert: 0, warning: 1, available: 2, waiting: 3, completedOutOfRange: 4, completed: 5 };
        return statusOrder[rangeInfoA.status] - statusOrder[rangeInfoB.status];
      }),
    streak: configuredTasks.filter(([_, config]) => config.metricType === 'streak'),
    daysSince: configuredTasks.filter(([_, config]) => config.metricType === 'daysSince')
  };

  const renderTaskCard = (taskTypeCode: string, config: any) => {
    const taskType = TASK_TYPES.find(t => t.id === taskTypeCode);
    const metric = calculateMetric(config, taskTypeCode);
    
    if (!taskType) return null;

    const alertBorderStyle = getAlertBorderStyle(config, taskTypeCode);

    return (
      <TouchableOpacity
        key={taskTypeCode}
        style={[styles.metricCard, alertBorderStyle]}
        onPress={() => onConfigureTask(taskTypeCode as TaskTypeCode)}
      >
        <View style={styles.compactHeader}>
          <View style={styles.taskInfo}>
            <Ionicons 
              name={taskType.icon as any} 
              size={20} 
              color={taskType.color} 
            />
            <Text style={styles.taskName}>{taskType.name}</Text>
          </View>
          <Text style={styles.metricLabel}>
            {getMetricText(config, metric, taskTypeCode)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSection = (title: string, tasks: [string, any][]) => {
    if (tasks.length === 0) return null;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {tasks.map(([taskTypeCode, config]) => renderTaskCard(taskTypeCode, config))}
        <View style={styles.sectionSeparator} />
      </View>
    );
  };

  return (
        <>
    <ScrollView style={styles.container}>
      {configuredTasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="analytics-outline" size={64} color="#8E8E93" />
          <Text style={styles.emptyStateTitle}>No hay tareas configuradas</Text>
          <Text style={styles.emptyStateText}>
            Configura las tareas que quieres trackear para ver tus métricas aquí
          </Text>
        </View>
      ) : (
        <View style={styles.metricsContainer}>
          {renderSection('🚨 Alertas', groupedTasks.alert)}
          {renderSection('� Rango de fechas', groupedTasks.rangeWindow)}
          {renderSection('🔥 Rachas', groupedTasks.streak)}
          {renderSection('📊 Días desde', groupedTasks.daysSince)}
        </View>
      )}

    </ScrollView>
        <TouchableOpacity style={styles.addButton} onPress={onAddTask}>
          <Text style={styles.addButtonText}>Agregar tarea</Text>
        </TouchableOpacity>
        </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1D1D1F',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6D6D6D',
    textAlign: 'center',
    lineHeight: 22,
  },
  metricsContainer: {
    paddingHorizontal: 10,
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 6,
    marginBottom: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  section: {
    marginBottom: 20,
  },
  sectionSeparator: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginTop: 16,
    marginHorizontal: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1D1D1F',
    marginLeft: 10,
    marginBottom: 8,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1D1D1F',
    marginLeft: 8,
  },
  metricLabel: {
    fontSize: 14,
    color: '#6D6D6D',
    fontWeight: '500',
  },
  addButton: {
    margin: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F8FF',
    borderWidth: 2,
    borderColor: '#007AFF',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 6,
  },
  addButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
});