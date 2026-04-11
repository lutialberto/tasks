import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView,
  NativeScrollEvent,
  NativeSyntheticEvent
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Task from '../models/task';
import TASK_TYPES, { TaskTypeCode, TaskType } from '../models/taskType';
import { formatDate } from '../utils/dateUtils';

interface AddTaskViewProps {
  selectedDate: string;
  selectedTaskTypes: TaskTypeCode[];
  setSelectedTaskTypes: (types: TaskTypeCode[]) => void;
  onSaveTask: () => void;
  onDatePress: () => void;
  tasksForDate: Task[];
}

export default function AddTaskView({
  selectedDate,
  selectedTaskTypes,
  setSelectedTaskTypes,
  onSaveTask,
  onDatePress,
  tasksForDate
}: AddTaskViewProps) {
  const [originalTaskTypes, setOriginalTaskTypes] = useState<TaskTypeCode[]>([]);
  const [lastProcessedDate, setLastProcessedDate] = useState<string>('');
  const [showTopGradient, setShowTopGradient] = useState(false);
  const [showBottomGradient, setShowBottomGradient] = useState(false);
  const [orderedTaskTypes, setOrderedTaskTypes] = useState<TaskType[]>(TASK_TYPES);

  // Obtener tipos de tareas ya registrados para este día
  const existingTaskTypes = tasksForDate.map(task => task.types[0]);

  // Resetear y cargar tareas existentes cuando cambia la fecha
  useEffect(() => {
    if (selectedDate !== lastProcessedDate) {
      setLastProcessedDate(selectedDate);
      setOriginalTaskTypes(existingTaskTypes);
      
      // Ordenar tipos de tareas: primero las guardadas, luego las demás
      const savedTaskTypes = TASK_TYPES.filter(type => 
        existingTaskTypes.includes(type.id)
      );
      const remainingTaskTypes = TASK_TYPES.filter(type => 
        !existingTaskTypes.includes(type.id)
      );
      setOrderedTaskTypes([...savedTaskTypes, ...remainingTaskTypes]);
      
      // SIEMPRE resetear las selecciones a solo las tareas existentes para esta fecha
      setSelectedTaskTypes([...existingTaskTypes]);
    }
  }, [selectedDate]);

  // Actualizar cuando cambien las tareas para la fecha (independiente del cambio de fecha)
  useEffect(() => {
    // Si ya procesamos esta fecha, actualizar las tareas originales sin cambiar las selecciones
    if (selectedDate === lastProcessedDate) {
      setOriginalTaskTypes(existingTaskTypes);
    }
  }, [tasksForDate]);

  const toggleTaskType = (typeId: TaskTypeCode) => {
    setSelectedTaskTypes(
      selectedTaskTypes.includes(typeId) 
        ? selectedTaskTypes.filter(id => id !== typeId)
        : [...selectedTaskTypes, typeId]
    );
  };

  const handleUndo = () => {
    // Restablecer a las tareas originales (las que ya estaban registradas)
    setSelectedTaskTypes([...originalTaskTypes]);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    
    // Si puede scrollear hacia arriba (no está en el top)
    setShowTopGradient(contentOffset.y > 0);
    
    // Si puede scrollear hacia abajo (no está en el bottom)
    setShowBottomGradient(
      contentOffset.y < contentSize.height - layoutMeasurement.height - 10
    );
  };

  return (
    <View style={styles.container}>      
      {/* Selector de Fecha - Fijo arriba */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fecha</Text>
        <TouchableOpacity 
          style={styles.dateSelector}
          onPress={onDatePress}
        >
          <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
        </TouchableOpacity>
      </View>

      {/* Selector de Tipos de Tareas - Scrollable */}
      <View style={styles.taskSection}>
        <Text style={styles.sectionTitle}>Tipos de Tareas</Text>
        {/* <View style={styles.taskCard}> */}
          <View style={styles.scrollContainer}>
          <ScrollView 
            style={styles.taskScrollContainer} 
            showsVerticalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
          >
            <View style={styles.taskTypesGrid}>
              {orderedTaskTypes.map(type => {
                const isSelected = selectedTaskTypes.includes(type.id);
                const isOriginallyExisting = originalTaskTypes.includes(type.id);
                const isDeselected = isOriginallyExisting && !isSelected;
                
                let backgroundColor = '#F0F0F0'; // Normal
                let textColor = '#333';
                let iconColor = '#333';
                
                if (isSelected) {
                  backgroundColor = type.color; // Seleccionado
                  textColor = 'white';
                  iconColor = 'white';
                }
                
                return (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.taskTypeButton,
                      { backgroundColor },
                      isDeselected && styles.deselectedTaskType
                    ]}
                    onPress={() => toggleTaskType(type.id)}
                  >
                    <Ionicons
                      name={type.icon as any}
                      size={20}
                      color={iconColor}
                      style={styles.taskIcon}
                    />
                    <Text style={[
                      styles.taskTypeText,
                      { color: textColor }
                    ]}>
                      {type.name}
                    </Text>
                    {isDeselected && (
                      <Ionicons
                        name="close-circle"
                        size={16}
                        color="#FF3B30"
                        style={styles.statusIcon}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Gradiente superior */}
          {showTopGradient && (
            <LinearGradient
              colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0.15)', 'transparent']}
              style={styles.topGradient}
              pointerEvents="none"
            />
          )}

          {/* Gradiente inferior */}
          {showBottomGradient && (
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.45)']}
              style={styles.bottomGradient}
              pointerEvents="none"
            />
          )}
          </View>
        {/* </View> */}
      </View>

      {/* Botones de Acción - Fijo abajo */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.undoButton} onPress={handleUndo}>
          <Ionicons name="arrow-undo" size={18} color="#007AFF" style={styles.buttonIcon} />
          <Text style={styles.undoButtonText}>Deshacer</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.saveButton} onPress={onSaveTask}>
          <Text style={styles.saveButtonText}>Guardar Tareas</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 10
  },
  section: {
  },
  taskSection: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
    position: 'relative',
  },
  taskScrollContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  dateSelector: {
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5E7',
  },
  dateText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#333',
    textTransform: 'capitalize',
  },
  taskTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  taskTypeButton: {
    width: '48%',
    padding: 15,
    marginBottom: 10,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'relative',
  },
  deselectedTaskType: {
    borderWidth: 2,
    borderColor: '#FF3B30',
    borderStyle: 'dashed',
  },
  taskIcon: {
    marginRight: 8,
  },
  statusIcon: {
    position: 'absolute',
    top: 5,
    right: 5,
  },
  taskTypeText: {
    fontSize: 16,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  undoButton: {
    backgroundColor: 'transparent',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    flex: 0.45,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  buttonIcon: {
    marginRight: 8,
  },
  undoButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    flex: 0.5,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 30,
    zIndex: 1,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 30,
    zIndex: 1,
  },
});