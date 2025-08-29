import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note, CalendarEvent, FitnessData, WorkoutSession } from '../types';

const STORAGE_KEYS = {
  NOTES: 'personal_app_notes',
  CALENDAR_EVENTS: 'personal_app_calendar_events',
  FITNESS_DATA: 'personal_app_fitness_data',
  WORKOUTS: 'personal_app_workouts',
};

export const StorageService = {
  // Notes
  async saveNotes(notes: Note[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  },

  async loadNotes(): Promise<Note[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.NOTES);
    return data ? JSON.parse(data) : [];
  },

  // Calendar Events
  async saveCalendarEvents(events: CalendarEvent[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.CALENDAR_EVENTS, JSON.stringify(events));
  },

  async loadCalendarEvents(): Promise<CalendarEvent[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CALENDAR_EVENTS);
    return data ? JSON.parse(data) : [];
  },

  // Fitness Data
  async saveFitnessData(data: FitnessData[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.FITNESS_DATA, JSON.stringify(data));
  },

  async loadFitnessData(): Promise<FitnessData[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.FITNESS_DATA);
    return data ? JSON.parse(data) : [];
  },

  // Workouts
  async saveWorkouts(workouts: WorkoutSession[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
  },

  async loadWorkouts(): Promise<WorkoutSession[]> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.WORKOUTS);
    return data ? JSON.parse(data) : [];
  },

  // Clear all data
  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  },
};