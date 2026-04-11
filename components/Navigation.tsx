import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';

interface NavigationProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export default function Navigation({ currentView, onViewChange }: NavigationProps) {
  return (
    <View style={styles.navigation}>
      <TouchableOpacity
        style={[styles.navButton, currentView === 'add' && styles.activeNavButton]}
        onPress={() => onViewChange('add')}
      >
        <Text style={[styles.navButtonText, currentView === 'add' && styles.activeNavButtonText]}>
          Agregar
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.navButton, currentView === 'calendar' && styles.activeNavButton]}
        onPress={() => onViewChange('calendar')}
      >
        <Text style={[styles.navButtonText, currentView === 'calendar' && styles.activeNavButtonText]}>
          Calendario
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.navButton, currentView === 'dashboard' && styles.activeNavButton]}
        onPress={() => onViewChange('dashboard')}
      >
        <Text style={[styles.navButtonText, currentView === 'dashboard' && styles.activeNavButtonText]}>
          Dashboard
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  navigation: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 25,
    padding: 4,
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  activeNavButton: {
    backgroundColor: '#007AFF',
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  activeNavButtonText: {
    color: 'white',
  },
});