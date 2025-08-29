import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
  Appbar,
  Card,
  Text,
  Button,
  Portal,
  Modal,
  TextInput,
  useTheme,
  ProgressBar,
  IconButton,
  Divider,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { FitnessData, WorkoutSession } from '../types';
import { StorageService } from '../services/storage';

export function FitnessScreen() {
  const [fitnessData, setFitnessData] = useState<FitnessData[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [workoutModalVisible, setWorkoutModalVisible] = useState(false);
  const [steps, setSteps] = useState('');
  const [calories, setCalories] = useState('');
  const [exerciseMinutes, setExerciseMinutes] = useState('');
  const [weight, setWeight] = useState('');
  const [workoutName, setWorkoutName] = useState('');
  const [workoutDuration, setWorkoutDuration] = useState('');
  const [workoutCalories, setWorkoutCalories] = useState('');
  const theme = useTheme();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [savedFitnessData, savedWorkouts] = await Promise.all([
      StorageService.loadFitnessData(),
      StorageService.loadWorkouts(),
    ]);
    setFitnessData(savedFitnessData);
    setWorkouts(savedWorkouts);
  };

  const saveFitnessData = async (newData: FitnessData[]) => {
    await StorageService.saveFitnessData(newData);
    setFitnessData(newData);
  };

  const saveWorkouts = async (newWorkouts: WorkoutSession[]) => {
    await StorageService.saveWorkouts(newWorkouts);
    setWorkouts(newWorkouts);
  };

  const handleSaveDailyData = () => {
    if (!steps.trim() && !calories.trim() && !exerciseMinutes.trim() && !weight.trim()) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingDataIndex = fitnessData.findIndex(data => {
      const dataDate = new Date(data.date);
      dataDate.setHours(0, 0, 0, 0);
      return dataDate.getTime() === today.getTime();
    });

    const newData: FitnessData = {
      id: existingDataIndex >= 0 ? fitnessData[existingDataIndex].id : Date.now().toString(),
      date: today,
      steps: parseInt(steps) || 0,
      caloriesBurned: parseInt(calories) || 0,
      exerciseMinutes: parseInt(exerciseMinutes) || 0,
      weight: weight.trim() ? parseFloat(weight) : undefined,
    };

    let updatedData: FitnessData[];
    if (existingDataIndex >= 0) {
      updatedData = fitnessData.map((data, index) =>
        index === existingDataIndex ? newData : data
      );
    } else {
      updatedData = [newData, ...fitnessData];
    }

    saveFitnessData(updatedData);
    setModalVisible(false);
    setSteps('');
    setCalories('');
    setExerciseMinutes('');
    setWeight('');
  };

  const handleSaveWorkout = () => {
    if (!workoutName.trim() || !workoutDuration.trim()) return;

    const newWorkout: WorkoutSession = {
      id: Date.now().toString(),
      name: workoutName,
      duration: parseInt(workoutDuration),
      caloriesBurned: parseInt(workoutCalories) || 0,
      date: new Date(),
    };

    const updatedWorkouts = [newWorkout, ...workouts];
    saveWorkouts(updatedWorkouts);
    setWorkoutModalVisible(false);
    setWorkoutName('');
    setWorkoutDuration('');
    setWorkoutCalories('');
  };

  const getTodaysData = (): FitnessData | null => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return fitnessData.find(data => {
      const dataDate = new Date(data.date);
      dataDate.setHours(0, 0, 0, 0);
      return dataDate.getTime() === today.getTime();
    }) || null;
  };

  const getWeeklyStats = () => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const weekData = fitnessData.filter(data => new Date(data.date) >= weekAgo);
    
    const totalSteps = weekData.reduce((sum, data) => sum + data.steps, 0);
    const totalCalories = weekData.reduce((sum, data) => sum + data.caloriesBurned, 0);
    const totalExercise = weekData.reduce((sum, data) => sum + data.exerciseMinutes, 0);
    
    return {
      totalSteps,
      totalCalories,
      totalExercise,
      averageSteps: Math.round(totalSteps / 7),
      averageCalories: Math.round(totalCalories / 7),
      averageExercise: Math.round(totalExercise / 7),
    };
  };

  const todaysData = getTodaysData();
  const weeklyStats = getWeeklyStats();
  const recentWorkouts = workouts.slice(0, 5);

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="Fitness Tracker" />
      </Appbar.Header>

      <ScrollView style={styles.content}>
        {/* Today's Progress */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>Today's Progress</Text>
            
            <View style={styles.progressItem}>
              <View style={styles.progressHeader}>
                <Icon name="directions-walk" size={24} color={theme.colors.primary} />
                <Text variant="bodyLarge">Steps</Text>
                <Text variant="bodyLarge">{todaysData?.steps || 0} / 10,000</Text>
              </View>
              <ProgressBar 
                progress={(todaysData?.steps || 0) / 10000} 
                style={styles.progressBar} 
              />
            </View>

            <View style={styles.progressItem}>
              <View style={styles.progressHeader}>
                <Icon name="local-fire-department" size={24} color={theme.colors.primary} />
                <Text variant="bodyLarge">Calories</Text>
                <Text variant="bodyLarge">{todaysData?.caloriesBurned || 0} / 500</Text>
              </View>
              <ProgressBar 
                progress={(todaysData?.caloriesBurned || 0) / 500} 
                style={styles.progressBar} 
              />
            </View>

            <View style={styles.progressItem}>
              <View style={styles.progressHeader}>
                <Icon name="timer" size={24} color={theme.colors.primary} />
                <Text variant="bodyLarge">Exercise</Text>
                <Text variant="bodyLarge">{todaysData?.exerciseMinutes || 0} / 30 min</Text>
              </View>
              <ProgressBar 
                progress={(todaysData?.exerciseMinutes || 0) / 30} 
                style={styles.progressBar} 
              />
            </View>

            {todaysData?.weight && (
              <View style={styles.weightItem}>
                <Icon name="scale" size={24} color={theme.colors.primary} />
                <Text variant="bodyLarge">Weight: {todaysData.weight} kg</Text>
              </View>
            )}
          </Card.Content>
          
          <Card.Actions>
            <Button onPress={() => setModalVisible(true)}>Update Data</Button>
          </Card.Actions>
        </Card>

        {/* Weekly Stats */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>Weekly Summary</Text>
            
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text variant="bodySmall">Total Steps</Text>
                <Text variant="titleLarge">{weeklyStats.totalSteps.toLocaleString()}</Text>
                <Text variant="bodySmall">Avg: {weeklyStats.averageSteps.toLocaleString()}/day</Text>
              </View>
              
              <View style={styles.statItem}>
                <Text variant="bodySmall">Total Calories</Text>
                <Text variant="titleLarge">{weeklyStats.totalCalories}</Text>
                <Text variant="bodySmall">Avg: {weeklyStats.averageCalories}/day</Text>
              </View>
              
              <View style={styles.statItem}>
                <Text variant="bodySmall">Exercise Time</Text>
                <Text variant="titleLarge">{weeklyStats.totalExercise}m</Text>
                <Text variant="bodySmall">Avg: {weeklyStats.averageExercise}m/day</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Recent Workouts */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.workoutHeader}>
              <Text variant="titleMedium">Recent Workouts</Text>
              <Button onPress={() => setWorkoutModalVisible(true)}>Add Workout</Button>
            </View>
            
            {recentWorkouts.length === 0 ? (
              <Text variant="bodyMedium" style={styles.noWorkouts}>
                No workouts recorded yet
              </Text>
            ) : (
              recentWorkouts.map((workout, index) => (
                <View key={workout.id}>
                  <View style={styles.workoutItem}>
                    <View>
                      <Text variant="titleSmall">{workout.name}</Text>
                      <Text variant="bodySmall">
                        {workout.duration} min • {workout.caloriesBurned} cal
                      </Text>
                      <Text variant="bodySmall" style={styles.workoutDate}>
                        {new Date(workout.date).toLocaleDateString()}
                      </Text>
                    </View>
                    <Icon name="fitness-center" size={24} color={theme.colors.primary} />
                  </View>
                  {index < recentWorkouts.length - 1 && <Divider style={styles.divider} />}
                </View>
              ))
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Daily Data Modal */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>Update Daily Data</Text>
          
          <TextInput
            label="Steps"
            value={steps}
            onChangeText={setSteps}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            placeholder={todaysData?.steps?.toString() || "0"}
          />
          
          <TextInput
            label="Calories Burned"
            value={calories}
            onChangeText={setCalories}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            placeholder={todaysData?.caloriesBurned?.toString() || "0"}
          />
          
          <TextInput
            label="Exercise Minutes"
            value={exerciseMinutes}
            onChangeText={setExerciseMinutes}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            placeholder={todaysData?.exerciseMinutes?.toString() || "0"}
          />
          
          <TextInput
            label="Weight (kg) - Optional"
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            style={styles.input}
            mode="outlined"
            placeholder={todaysData?.weight?.toString() || ""}
          />
          
          <View style={styles.modalButtons}>
            <Button onPress={() => setModalVisible(false)}>Cancel</Button>
            <Button mode="contained" onPress={handleSaveDailyData}>Save</Button>
          </View>
        </Modal>
      </Portal>

      {/* Workout Modal */}
      <Portal>
        <Modal
          visible={workoutModalVisible}
          onDismiss={() => setWorkoutModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>Add Workout</Text>
          
          <TextInput
            label="Workout Name"
            value={workoutName}
            onChangeText={setWorkoutName}
            style={styles.input}
            mode="outlined"
            placeholder="e.g., Morning Run, Gym Session"
          />
          
          <TextInput
            label="Duration (minutes)"
            value={workoutDuration}
            onChangeText={setWorkoutDuration}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
          />
          
          <TextInput
            label="Calories Burned (optional)"
            value={workoutCalories}
            onChangeText={setWorkoutCalories}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
          />
          
          <View style={styles.modalButtons}>
            <Button onPress={() => setWorkoutModalVisible(false)}>Cancel</Button>
            <Button mode="contained" onPress={handleSaveWorkout}>Save</Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  cardTitle: {
    marginBottom: 16,
  },
  progressItem: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  weightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  noWorkouts: {
    textAlign: 'center',
    opacity: 0.6,
    marginTop: 8,
  },
  workoutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  workoutDate: {
    opacity: 0.6,
  },
  divider: {
    marginVertical: 4,
  },
  modal: {
    margin: 20,
    padding: 20,
    borderRadius: 8,
  },
  modalTitle: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
});