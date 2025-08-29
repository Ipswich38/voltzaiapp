export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  tags?: string[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  isAllDay: boolean;
}

export interface FitnessData {
  id: string;
  date: Date;
  steps: number;
  caloriesBurned: number;
  exerciseMinutes: number;
  weight?: number;
}

export interface WorkoutSession {
  id: string;
  name: string;
  duration: number;
  caloriesBurned: number;
  date: Date;
  exercises?: Exercise[];
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
  weight?: number;
  duration?: number;
}