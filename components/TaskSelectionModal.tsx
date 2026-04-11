import React from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaskTypeCode } from '../models/taskType';
import TASK_TYPES from '../models/taskType';

interface TaskSelectionModalProps {
  visible: boolean;
  excludedTasks: TaskTypeCode[];
  onSelectTask: (taskType: TaskTypeCode) => void;
  onCancel: () => void;
}

export default function TaskSelectionModal({ 
  visible, 
  excludedTasks, 
  onSelectTask, 
  onCancel 
}: TaskSelectionModalProps) {
  const availableTasks = TASK_TYPES.filter(task => !excludedTasks.includes(task.id));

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
            <Text style={styles.title}>Seleccionar tarea</Text>
            <TouchableOpacity onPress={onCancel} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.taskList} showsVerticalScrollIndicator={false}>
            {availableTasks.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>
                  Todas las tareas ya están configuradas en el dashboard
                </Text>
              </View>
            ) : (
              availableTasks.map((task) => (
                <TouchableOpacity
                  key={task.id}
                  style={styles.taskOption}
                  onPress={() => onSelectTask(task.id)}
                >
                  <Ionicons 
                    name={task.icon as any} 
                    size={24} 
                    color={task.color} 
                  />
                  <Text style={styles.taskName}>{task.name}</Text>
                  <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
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
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1D1D1F',
  },
  closeButton: {
    padding: 4,
  },
  taskList: {
    maxHeight: 400,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6D6D6D',
    textAlign: 'center',
  },
  taskOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  taskName: {
    fontSize: 16,
    color: '#1D1D1F',
    marginLeft: 12,
    flex: 1,
  },
});