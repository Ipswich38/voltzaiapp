import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
  Appbar,
  FAB,
  Card,
  Text,
  Portal,
  Modal,
  TextInput,
  Button,
  Switch,
  useTheme,
  IconButton,
} from 'react-native-paper';
import { Calendar } from 'react-native-calendars';
import DatePicker from 'react-native-date-picker';
import { CalendarEvent } from '../types';
import { StorageService } from '../services/storage';

export function CalendarScreen() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [isAllDay, setIsAllDay] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    const savedEvents = await StorageService.loadCalendarEvents();
    setEvents(savedEvents);
  };

  const saveEvents = async (newEvents: CalendarEvent[]) => {
    await StorageService.saveCalendarEvents(newEvents);
    setEvents(newEvents);
  };

  const handleCreateEvent = () => {
    setEditingEvent(null);
    setTitle('');
    setDescription('');
    const selectedDateTime = new Date(selectedDate);
    setStartDate(selectedDateTime);
    setEndDate(new Date(selectedDateTime.getTime() + 60 * 60 * 1000)); // 1 hour later
    setIsAllDay(false);
    setModalVisible(true);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setTitle(event.title);
    setDescription(event.description || '');
    setStartDate(new Date(event.startDate));
    setEndDate(new Date(event.endDate));
    setIsAllDay(event.isAllDay);
    setModalVisible(true);
  };

  const handleSaveEvent = () => {
    if (!title.trim()) return;

    let updatedEvents: CalendarEvent[];

    if (editingEvent) {
      updatedEvents = events.map(event =>
        event.id === editingEvent.id
          ? {
              ...event,
              title,
              description,
              startDate,
              endDate,
              isAllDay,
            }
          : event
      );
    } else {
      const newEvent: CalendarEvent = {
        id: Date.now().toString(),
        title,
        description,
        startDate,
        endDate,
        isAllDay,
      };
      updatedEvents = [...events, newEvent];
    }

    saveEvents(updatedEvents);
    setModalVisible(false);
  };

  const handleDeleteEvent = (eventId: string) => {
    const updatedEvents = events.filter(event => event.id !== eventId);
    saveEvents(updatedEvents);
  };

  const getMarkedDates = () => {
    const marked: any = {};
    events.forEach(event => {
      const date = new Date(event.startDate).toISOString().split('T')[0];
      marked[date] = { marked: true, dotColor: theme.colors.primary };
    });
    marked[selectedDate] = {
      ...marked[selectedDate],
      selected: true,
      selectedColor: theme.colors.primary,
    };
    return marked;
  };

  const getEventsForDate = (date: string) => {
    return events.filter(event => {
      const eventDate = new Date(event.startDate).toISOString().split('T')[0];
      return eventDate === date;
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const dayEvents = getEventsForDate(selectedDate);

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="Calendar" />
      </Appbar.Header>

      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        markedDates={getMarkedDates()}
        theme={{
          backgroundColor: theme.colors.surface,
          calendarBackground: theme.colors.surface,
          textSectionTitleColor: theme.colors.onSurface,
          selectedDayBackgroundColor: theme.colors.primary,
          selectedDayTextColor: theme.colors.onPrimary,
          todayTextColor: theme.colors.primary,
          dayTextColor: theme.colors.onSurface,
          textDisabledColor: theme.colors.outline,
          dotColor: theme.colors.primary,
          selectedDotColor: theme.colors.onPrimary,
          arrowColor: theme.colors.primary,
          monthTextColor: theme.colors.onSurface,
          indicatorColor: theme.colors.primary,
        }}
      />

      <ScrollView style={styles.eventsContainer}>
        <Text variant="titleMedium" style={styles.eventsTitle}>
          Events for {new Date(selectedDate).toLocaleDateString()}
        </Text>
        
        {dayEvents.length === 0 ? (
          <Text variant="bodyMedium" style={styles.noEvents}>
            No events for this day
          </Text>
        ) : (
          dayEvents.map((event) => (
            <Card key={event.id} style={styles.eventCard} onPress={() => handleEditEvent(event)}>
              <Card.Content>
                <Text variant="titleSmall">{event.title}</Text>
                {event.description && (
                  <Text variant="bodySmall" style={styles.eventDescription}>
                    {event.description}
                  </Text>
                )}
                <Text variant="bodySmall" style={styles.eventTime}>
                  {event.isAllDay
                    ? 'All day'
                    : `${formatTime(new Date(event.startDate))} - ${formatTime(new Date(event.endDate))}`
                  }
                </Text>
              </Card.Content>
              <Card.Actions>
                <IconButton
                  icon="delete"
                  onPress={() => handleDeleteEvent(event.id)}
                />
              </Card.Actions>
            </Card>
          ))
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleCreateEvent}
      />

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <ScrollView>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {editingEvent ? 'Edit Event' : 'Create Event'}
            </Text>
            
            <TextInput
              label="Title"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
              mode="outlined"
            />
            
            <TextInput
              label="Description"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              style={styles.input}
              mode="outlined"
            />

            <View style={styles.switchRow}>
              <Text variant="bodyLarge">All day event</Text>
              <Switch value={isAllDay} onValueChange={setIsAllDay} />
            </View>

            <View style={styles.dateRow}>
              <Text variant="bodyLarge">Start:</Text>
              <Button onPress={() => setShowStartDatePicker(true)}>
                {isAllDay
                  ? startDate.toLocaleDateString()
                  : `${startDate.toLocaleDateString()} ${formatTime(startDate)}`
                }
              </Button>
            </View>

            <View style={styles.dateRow}>
              <Text variant="bodyLarge">End:</Text>
              <Button onPress={() => setShowEndDatePicker(true)}>
                {isAllDay
                  ? endDate.toLocaleDateString()
                  : `${endDate.toLocaleDateString()} ${formatTime(endDate)}`
                }
              </Button>
            </View>
            
            <View style={styles.modalButtons}>
              <Button onPress={() => setModalVisible(false)}>
                Cancel
              </Button>
              <Button mode="contained" onPress={handleSaveEvent}>
                Save
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      <DatePicker
        modal
        open={showStartDatePicker}
        date={startDate}
        mode={isAllDay ? 'date' : 'datetime'}
        onConfirm={(date) => {
          setShowStartDatePicker(false);
          setStartDate(date);
        }}
        onCancel={() => setShowStartDatePicker(false)}
      />

      <DatePicker
        modal
        open={showEndDatePicker}
        date={endDate}
        mode={isAllDay ? 'date' : 'datetime'}
        onConfirm={(date) => {
          setShowEndDatePicker(false);
          setEndDate(date);
        }}
        onCancel={() => setShowEndDatePicker(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  eventsContainer: {
    flex: 1,
    padding: 16,
  },
  eventsTitle: {
    marginBottom: 12,
  },
  noEvents: {
    textAlign: 'center',
    opacity: 0.6,
    marginTop: 20,
  },
  eventCard: {
    marginBottom: 8,
  },
  eventDescription: {
    marginTop: 4,
    opacity: 0.7,
  },
  eventTime: {
    marginTop: 4,
    opacity: 0.6,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modal: {
    margin: 20,
    padding: 20,
    borderRadius: 8,
    maxHeight: '80%',
  },
  modalTitle: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 16,
  },
});