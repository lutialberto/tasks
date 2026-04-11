import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// Hooks personalizados
import { useTasks } from './hooks/useTasks';
import { useDashboardConfigs } from './hooks/useDashboardConfigs';

// Componentes
import Navigation from './components/Navigation';
import AddTaskView from './components/AddTaskView';
import CalendarView from './components/CalendarView';
import DashboardView from './components/DashboardView';
import TaskConfigModal from './components/TaskConfigModal';
import TaskSelectionModal from './components/TaskSelectionModal';

// Utils
import { getCurrentDate } from './utils/dateUtils';
import { TaskTypeCode } from './models/taskType';
import { TaskDashboardConfig } from './models/task';

export default function App() {
  const [currentView, setCurrentView] = useState('add');
  const [selectedDate, setSelectedDate] = useState(getCurrentDate());
  const [selectedTaskTypes, setSelectedTaskTypes] = useState<TaskTypeCode[]>([]);
  
  // Modal states
  const [showTaskSelection, setShowTaskSelection] = useState(false);
  const [showTaskConfig, setShowTaskConfig] = useState(false);
  const [configTaskType, setConfigTaskType] = useState<TaskTypeCode | null>(null);
  
  const { tasks, calendarData, saveTasksForDate, getTasksForDate } = useTasks();
  const { dashboardConfigs, saveConfig, deleteConfig, updateLastCompleted } = useDashboardConfigs(tasks);

  const handleSaveTask = async () => {
    const success = await saveTasksForDate(selectedDate, selectedTaskTypes);
    if (success) {
      // Actualizar lastCompleted para tareas configuradas en dashboard
      await updateLastCompleted(selectedTaskTypes, selectedDate);
      
      setSelectedTaskTypes([]);
      setCurrentView('calendar');
    }
  };

  const handleDatePress = (dateString: string) => {
    setSelectedDate(dateString);
    setCurrentView('add');
  };

  const handleCalendarDatePress = () => {
    setCurrentView('calendar');
  };

  const handleConfigureTask = (taskType: TaskTypeCode) => {
    setConfigTaskType(taskType);
    setShowTaskConfig(true);
  };

  const handleAddTaskToDashboard = () => {
    setShowTaskSelection(true);
  };

  const handleSelectTaskForDashboard = (taskType: TaskTypeCode) => {
    setShowTaskSelection(false);
    setConfigTaskType(taskType);
    setShowTaskConfig(true);
  };

  const handleSaveTaskConfig = async (taskType: TaskTypeCode, config: TaskDashboardConfig) => {
    await saveConfig(taskType, config);
    setShowTaskConfig(false);
    setConfigTaskType(null);
  };

  const handleDeleteTaskConfig = async (taskType: TaskTypeCode) => {
    await deleteConfig(taskType);
    setShowTaskConfig(false);
    setConfigTaskType(null);
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'add':
        return (
          <AddTaskView
            selectedDate={selectedDate}
            selectedTaskTypes={selectedTaskTypes}
            setSelectedTaskTypes={setSelectedTaskTypes}
            onSaveTask={handleSaveTask}
            onDatePress={handleCalendarDatePress}
            tasksForDate={getTasksForDate(selectedDate)}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            selectedDate={selectedDate}
            tasks={tasks}
            onDayPress={handleDatePress}
          />
        );
      case 'dashboard':
        return (
          <DashboardView
            dashboardConfigs={dashboardConfigs}
            tasks={tasks}
            onConfigureTask={handleConfigureTask}
            onAddTask={handleAddTaskToDashboard}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <Navigation 
          currentView={currentView} 
          onViewChange={setCurrentView} 
        />

        {renderCurrentView()}
        
        <TaskSelectionModal
          visible={showTaskSelection}
          excludedTasks={Object.keys(dashboardConfigs) as TaskTypeCode[]}
          onSelectTask={handleSelectTaskForDashboard}
          onCancel={() => setShowTaskSelection(false)}
        />

        <TaskConfigModal
          visible={showTaskConfig}
          taskType={configTaskType}
          existingConfig={configTaskType ? dashboardConfigs[configTaskType] : undefined}
          onSave={handleSaveTaskConfig}
          onCancel={() => {
            setShowTaskConfig(false);
            setConfigTaskType(null);
          }}
          onDelete={handleDeleteTaskConfig}
        />
        
        <StatusBar style="auto" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
