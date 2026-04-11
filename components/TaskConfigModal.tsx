import React, { useState } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, TextInput, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaskTypeCode } from '../models/taskType';
import { DashboardMetricType, TaskDashboardConfig } from '../models/task';
import TASK_TYPES from '../models/taskType';

interface TaskConfigModalProps {
  visible: boolean;
  taskType: TaskTypeCode | null;
  existingConfig?: TaskDashboardConfig;
  onSave: (taskType: TaskTypeCode, config: TaskDashboardConfig) => void;
  onCancel: () => void;
  onDelete?: (taskType: TaskTypeCode) => void;
}

const METRIC_TYPES: { type: DashboardMetricType; label: string; description: string }[] = [
  { type: 'streak', label: 'Racha', description: 'Cuantos días consecutivos has realizado la tarea' },
  { type: 'daysSince', label: 'Días desde', description: 'Cuántos días pasaron desde la última vez que realizaste la tarea' },
  { type: 'alert', label: 'Alerta', description: 'Prioriza visibilidad cuando hace mucho que no realizas la tarea' },
];

export default function TaskConfigModal({ 
  visible, 
  taskType, 
  existingConfig, 
  onSave, 
  onCancel, 
  onDelete 
}: TaskConfigModalProps) {
  const [metricType, setMetricType] = useState<DashboardMetricType>(existingConfig?.metricType || 'daysSince');
  const [windowDays, setWindowDays] = useState<string>(existingConfig?.windowDays?.toString() || '1');

  const taskTypeData = taskType ? TASK_TYPES.find(t => t.id === taskType) : null;

  const handleSave = () => {
    if (!taskType) return;

    let windowDaysNum = 1; // Default
    
    if (metricType === 'alert') {
      windowDaysNum = parseInt(windowDays);
      if (isNaN(windowDaysNum) || windowDaysNum < 1) {
        Alert.alert('Error', 'Los días deben ser un número mayor a 0');
        return;
      }
    }

    const config: TaskDashboardConfig = {
      metricType,
      windowDays: windowDaysNum,
      lastCompleted: existingConfig?.lastCompleted,
    };

    onSave(taskType, config);
  };

  const handleDelete = () => {
    if (!taskType || !onDelete) return;

    Alert.alert(
      'Eliminar configuración',
      `¿Estás seguro de que quieres eliminar la configuración de ${taskTypeData?.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => onDelete(taskType) },
      ]
    );
  };

  if (!taskType || !taskTypeData) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <View style={styles.taskInfo}>
              <Ionicons 
                name={taskTypeData.icon as any} 
                size={28} 
                color={taskTypeData.color} 
              />
              <Text style={styles.taskName}>{taskTypeData.name}</Text>
            </View>
            <TouchableOpacity onPress={onCancel} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.sectionTitle}>Tipo de métrica</Text>
            {METRIC_TYPES.map((metric) => (
              <TouchableOpacity
                key={metric.type}
                style={[
                  styles.metricOption,
                  metricType === metric.type && styles.selectedMetricOption
                ]}
                onPress={() => setMetricType(metric.type)}
              >
                <View style={styles.metricOptionContent}>
                  <Text style={[
                    styles.metricOptionLabel,
                    metricType === metric.type && styles.selectedMetricOptionText
                  ]}>
                    {metric.label}
                  </Text>
                  <Text style={[
                    styles.metricOptionDescription,
                    metricType === metric.type && styles.selectedMetricOptionText
                  ]}>
                    {metric.description}
                  </Text>
                </View>
                {metricType === metric.type && (
                  <Ionicons name="checkmark" size={20} color="#007AFF" />
                )}
              </TouchableOpacity>
            ))}

            {metricType === 'alert' && (
              <>
                <Text style={styles.sectionTitle}>Cantidad máxima de días</Text>
                <TextInput
                  style={styles.input}
                  value={windowDays}
                  onChangeText={setWindowDays}
                  keyboardType="number-pad"
                  placeholder="Ej: 1, 3, 7"
                />
                <Text style={styles.inputHelp}>
                  Cada cuántos días esperas hacer esta tarea? Cuando estés cerca de ese límite, la tarea se destacará para recordarte que es momento de hacerla.
                </Text>
              </>
            )}
          </ScrollView>

          <View style={styles.actions}>
            <View style={styles.actionButtons}>
              {existingConfig && onDelete && (
                <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                  <Text style={styles.deleteButtonText}>Eliminar</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginHorizontal: 20,
    width: '90%',
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  taskInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1D1D1F',
    marginLeft: 12,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1D1D1F',
    marginBottom: 12,
    marginTop: 8,
  },
  metricOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#F0F0F0',
    marginBottom: 8,
  },
  selectedMetricOption: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
  },
  metricOptionContent: {
    flex: 1,
  },
  metricOptionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1D1D1F',
    marginBottom: 2,
  },
  metricOptionDescription: {
    fontSize: 14,
    color: '#6D6D6D',
  },
  selectedMetricOptionText: {
    color: '#007AFF',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  inputHelp: {
    fontSize: 14,
    color: '#6D6D6D',
    marginBottom: 16,
  },
  actions: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    padding: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  deleteButtonText: {
    fontSize: 16,
    color: '#FF3B30',
    fontWeight: '500',
  },
  cancelButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#6D6D6D',
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  streakInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0F8FF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C7E7FF',
    marginTop: 8,
  },
  streakInfoText: {
    fontSize: 14,
    color: '#005C99',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
});