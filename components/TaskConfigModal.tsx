import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, TextInput, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaskTypeCode } from '../models/taskType';
import { DashboardMetricType, TaskDashboardConfig, RangeWindowConfig } from '../models/task';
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
  { type: 'rangeWindow', label: 'Rango de fechas', description: 'Ejecutar tarea en un rango específico de días (ej: primeros 10 días del mes)' },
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
  
  // Estados para rangeWindow
  const [periodType, setPeriodType] = useState<'monthly' | 'weekly' | 'quarterly' | 'yearly'>(existingConfig?.rangeConfig?.periodType || 'monthly');
  const [periodLength, setPeriodLength] = useState<string>(existingConfig?.rangeConfig?.periodLength?.toString() || '1');
  const [startDay, setStartDay] = useState<string>(existingConfig?.rangeConfig?.startDay?.toString() || '1');
  const [endDay, setEndDay] = useState<string>(existingConfig?.rangeConfig?.endDay?.toString() || '10');

  // Actualizar estados cuando cambie la configuración existente
  useEffect(() => {
    if (existingConfig) {
      setMetricType(existingConfig.metricType);
      setWindowDays(existingConfig.windowDays?.toString() || '1');
      
      if (existingConfig.rangeConfig) {
        setPeriodType(existingConfig.rangeConfig.periodType || 'monthly');
        setPeriodLength(existingConfig.rangeConfig.periodLength?.toString() || '1');
        setStartDay(existingConfig.rangeConfig.startDay?.toString() || '1');
        setEndDay(existingConfig.rangeConfig.endDay?.toString() || '10');
      } else {
        // Resetear a valores por defecto si no hay rangeConfig
        setPeriodType('monthly');
        setPeriodLength('1');
        setStartDay('1');
        setEndDay('10');
      }
    } else {
      // Resetear a valores por defecto si no hay configuración existente
      setMetricType('daysSince');
      setWindowDays('1');
      setPeriodType('monthly');
      setPeriodLength('1');
      setStartDay('1');
      setEndDay('10');
    }
  }, [existingConfig]);

  const taskTypeData = taskType ? TASK_TYPES.find(t => t.id === taskType) : null;

  const handleSave = () => {
    if (!taskType) return;

    let windowDaysNum = 1; // Default
    let rangeConfig: RangeWindowConfig | undefined;
    
    if (metricType === 'alert') {
      windowDaysNum = parseInt(windowDays);
      if (isNaN(windowDaysNum) || windowDaysNum < 1) {
        Alert.alert('Error', 'Los días deben ser un número mayor a 0');
        return;
      }
    }
    
    if (metricType === 'rangeWindow') {
      const startDayNum = parseInt(startDay);
      const endDayNum = parseInt(endDay);
      const periodLengthNum = parseInt(periodLength);
      
      if (isNaN(startDayNum) || isNaN(endDayNum) || startDayNum < 1) {
        Alert.alert('Error', 'Los días deben ser números válidos');
        return;
      }
      
      if (startDayNum >= endDayNum) {
        Alert.alert('Error', 'El día de inicio debe ser menor al día final');
        return;
      }
      
      if (isNaN(periodLengthNum) || periodLengthNum < 1) {
        Alert.alert('Error', 'La frecuencia debe ser un número mayor a 0');
        return;
      }
      
      rangeConfig = {
        periodType,
        periodLength: periodLengthNum,
        startDay: startDayNum,
        endDay: endDayNum
      };
      
      // Para rangeWindow, windowDays representa la duración del período completo
      windowDaysNum = periodType === 'weekly' ? 7 * periodLengthNum :
                     periodType === 'monthly' ? 30 * periodLengthNum :
                     periodType === 'quarterly' ? 90 * periodLengthNum :
                     365 * periodLengthNum; // yearly
    }

    const config: TaskDashboardConfig = {
      metricType,
      windowDays: windowDaysNum,
      rangeConfig,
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
            
            {metricType === 'rangeWindow' && (
              <>
                <Text style={styles.sectionTitle}>Configuración del rango</Text>
                
                <Text style={styles.fieldLabel}>Tipo de período</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity 
                    style={[styles.pickerOption, periodType === 'monthly' && styles.selectedPicker]}
                    onPress={() => setPeriodType('monthly')}
                  >
                    <Text style={[styles.pickerText, periodType === 'monthly' && styles.selectedPickerText]}>Mensual</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.pickerOption, periodType === 'weekly' && styles.selectedPicker]}
                    onPress={() => setPeriodType('weekly')}
                  >
                    <Text style={[styles.pickerText, periodType === 'weekly' && styles.selectedPickerText]}>Semanal</Text>
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.fieldLabel}>Frecuencia</Text>
                <TextInput
                  style={styles.input}
                  value={periodLength}
                  onChangeText={setPeriodLength}
                  keyboardType="number-pad"
                  placeholder="1"
                />
                <Text style={styles.inputHelp}>
                  Cada cuántos {periodType === 'monthly' ? 'meses' : 'semanas'} se repite esta tarea.
                </Text>
                
                <View style={styles.rangeInputs}>
                  <View style={styles.rangeInput}>
                    <Text style={styles.fieldLabel}>Día inicio</Text>
                    <TextInput
                      style={styles.input}
                      value={startDay}
                      onChangeText={setStartDay}
                      keyboardType="number-pad"
                      placeholder="1"
                    />
                  </View>
                  <View style={styles.rangeInput}>
                    <Text style={styles.fieldLabel}>Día final</Text>
                    <TextInput
                      style={styles.input}
                      value={endDay}
                      onChangeText={setEndDay}
                      keyboardType="number-pad"
                      placeholder="10"
                    />
                  </View>
                </View>
                
                <Text style={styles.inputHelp}>
                  {periodType === 'monthly' 
                    ? 'Ejemplo: "1" a "10" = primeros 10 días del mes.'
                    : 'Día 1=Domingo, 2=Lunes...7=Sábado. "2" a "6" = lunes a viernes.'
                  }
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
  fieldLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1D1D1F',
    marginBottom: 8,
    marginTop: 8,
  },
  pickerContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  pickerOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  selectedPicker: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
  },
  pickerText: {
    fontSize: 16,
    color: '#1D1D1F',
  },
  selectedPickerText: {
    color: '#007AFF',
    fontWeight: '500',
  },
  rangeInputs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  rangeInput: {
    flex: 1,
  },
});