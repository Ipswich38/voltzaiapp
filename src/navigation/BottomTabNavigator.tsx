import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { NotesScreen } from '../screens/NotesScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { FitnessScreen } from '../screens/FitnessScreen';

const Tab = createBottomTabNavigator();

export function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          if (route.name === 'Notes') {
            iconName = 'note';
          } else if (route.name === 'Calendar') {
            iconName = 'calendar-month';
          } else if (route.name === 'Fitness') {
            iconName = 'fitness-center';
          } else {
            iconName = 'circle';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Notes" component={NotesScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Fitness" component={FitnessScreen} />
    </Tab.Navigator>
  );
}