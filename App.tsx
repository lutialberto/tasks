import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// Hooks personalizados
import { useTasks } from './hooks/useTasks';

// Componentes
import Navigation from './components/Navigation';
import AddTaskView from './components/AddTaskView';
import CalendarView from './components/CalendarView';

// Utils
import { getCurrentDate } from './utils/dateUtils';
import { TaskTypeCode } from './models/taskType';

export default function App() {
  const [currentView, setCurrentView] = useState('add');
  const [selectedDate, setSelectedDate] = useState(getCurrentDate());
  const [selectedTaskTypes, setSelectedTaskTypes] = useState<TaskTypeCode[]>([]);
  
  const { tasks, calendarData, saveTasksForDate, getTasksForDate } = useTasks();

  const handleSaveTask = async () => {
    const success = await saveTasksForDate(selectedDate, selectedTaskTypes);
    if (success) {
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

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <Navigation 
          currentView={currentView} 
          onViewChange={setCurrentView} 
        />

        {currentView === 'add' ? (
          <AddTaskView
            selectedDate={selectedDate}
            selectedTaskTypes={selectedTaskTypes}
            setSelectedTaskTypes={setSelectedTaskTypes}
            onSaveTask={handleSaveTask}
            onDatePress={handleCalendarDatePress}
            tasksForDate={getTasksForDate(selectedDate)}
          />
        ) : (
          <CalendarView
            selectedDate={selectedDate}
            tasks={tasks}
            onDayPress={handleDatePress}
          />
        )}
        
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
