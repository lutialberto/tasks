import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import TASK_TYPES, { TaskTypeCode } from '../models/taskType';
import { generateCalendarData } from '../utils/calendarUtils';

interface CalendarViewProps {
  selectedDate: string;
  tasks: any[];
  onDayPress: (dateString: string) => void;
}

export default function CalendarView({ 
  selectedDate, 
  tasks,
  onDayPress 
}: CalendarViewProps) {
  const [highlightedTaskType, setHighlightedTaskType] = useState<TaskTypeCode | null>(null);
  const [showTopGradient, setShowTopGradient] = useState(false);
  const [showBottomGradient, setShowBottomGradient] = useState(false);

  // Generar datos del calendario siempre desde las tareas actuales
  const baseCalendarData = useMemo(() => {
    return generateCalendarData(tasks);
  }, [tasks]);

  const handleTaskTypePress = (taskTypeId: TaskTypeCode) => {
    if (highlightedTaskType === taskTypeId) {
      setHighlightedTaskType(null); // Deseleccionar
    } else {
      setHighlightedTaskType(taskTypeId); // Seleccionar
    }
  };

  const handleLegendScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    
    // Si puede scrollear hacia arriba (no está en el top)
    setShowTopGradient(contentOffset.y > 0);
    
    // Si puede scrollear hacia abajo (no está en el bottom)
    setShowBottomGradient(
      contentOffset.y < contentSize.height - layoutMeasurement.height - 10
    );
  };

  // Generar datos especiales del calendario cuando hay un tipo seleccionado
  const getCalendarData = useMemo(() => {
    if (!highlightedTaskType) {
      return baseCalendarData;
    }

    const highlightedCalendarData: any = {};
    
    // Primero, construir el calendario base con todos los días
    Object.keys(baseCalendarData).forEach(date => {
      highlightedCalendarData[date] = {
        ...baseCalendarData[date],
        marked: true
      };
    });
    
    // Luego, resaltar solo los días que contienen el tipo seleccionado
    const datesWithHighlightedType = new Set<string>();
    tasks.forEach(task => {
      if (task.types.includes(highlightedTaskType)) {
        datesWithHighlightedType.add(task.date);
      }
    });
    
    // Aplicar el resaltado a los días que tienen el tipo seleccionado
    datesWithHighlightedType.forEach(date => {
      highlightedCalendarData[date] = {
        ...highlightedCalendarData[date],
        selected: true,
        selectedColor: TASK_TYPES.find(t => t.id === highlightedTaskType)?.color || '#007AFF',
      };
    });

    return highlightedCalendarData;
  }, [baseCalendarData, highlightedTaskType, tasks]);
  return (
    <View style={styles.container}>
      <Calendar
        current={selectedDate}
        onDayPress={(day: any) => onDayPress(day.dateString)}
        markedDates={getCalendarData}
        markingType={'multi-dot'}
        theme={{
          backgroundColor: '#ffffff',
          calendarBackground: '#ffffff',
          textSectionTitleColor: '#b6c1cd',
          selectedDayBackgroundColor: '#00adf5',
          selectedDayTextColor: '#ffffff',
          todayTextColor: '#00adf5',
          dayTextColor: '#2d4150',
          textDisabledColor: '#d9e1e8',
          arrowColor: 'orange',
          monthTextColor: 'blue',
          indicatorColor: 'blue',
          textDayFontWeight: '300',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '300',
          textDayFontSize: 16,
          textMonthFontSize: 16,
          textDayHeaderFontSize: 13
        }}
      />
      
      {/* Leyenda de colores */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>
          Tipos de Tareas
        </Text>
        <View style={styles.legendScrollContainer}>
          <ScrollView 
            style={styles.legendScrollView}
            showsVerticalScrollIndicator={false}
            onScroll={handleLegendScroll}
            scrollEventThrottle={16}
          >
            <View style={styles.legendGrid}>
              {TASK_TYPES.map(type => (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.legendItem,
                    highlightedTaskType === type.id && styles.highlightedLegendItem
                  ]}
                  onPress={() => handleTaskTypePress(type.id)}
                >
                  <Ionicons
                    name={type.icon as any}
                    size={16}
                    color={highlightedTaskType === type.id ? '#fff' : type.color}
                    style={styles.legendIcon}
                  />
                  <Text style={[
                    styles.legendText,
                    highlightedTaskType === type.id && styles.highlightedLegendText
                  ]}>
                    {type.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Gradiente superior */}
          {showTopGradient && (
            <LinearGradient
              colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.08)', 'transparent']}
              style={styles.topGradient}
              pointerEvents="none"
            />
          )}

          {/* Gradiente inferior */}
          {showBottomGradient && (
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.08)', 'rgba(0,0,0,0.15)']}
              style={styles.bottomGradient}
              pointerEvents="none"
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
},
legend: {
    flex: 1,
    padding: 10,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  legendScrollContainer: {
    flex: 1,
    position: 'relative',
  },
  legendScrollView: {
    flex: 1,
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    marginBottom: 8,
    padding: 8,
    borderRadius: 8,
  },
  highlightedLegendItem: {
    backgroundColor: '#007AFF',
  },
  legendIcon: {
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#333',
  },
  highlightedLegendText: {
    color: '#fff',
    fontWeight: '600',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 25,
    zIndex: 1,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 25,
    zIndex: 1,
  },
});