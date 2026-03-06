import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  DatePickerIOS,
  TimePickerAndroid,
  Platform,
  ScrollView
} from 'react-native';
import { useApp, useTaskScheduler } from '../AppContext';
import { MaterialIcons } from 'react-native-vector-icons/MaterialIcons';

interface TaskSchedulerProps {
  visible: boolean;
  onClose: () => void;
  onTaskCreated: (taskId: string) => void;
}

export const TaskScheduler: React.FC<TaskSchedulerProps> = ({
  visible,
  onClose,
  onTaskCreated
}) => {
  const { selectedProduct, selectProduct } = useApp();
  const { createScheduledTask } = useTaskScheduler({
    onTaskComplete: (taskId, success) => {
      if (success) {
        onClose();
      }
    }
  });

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [taskName, setTaskName] = useState('');

  const handleScheduleTask = () => {
    if (!selectedProduct) {
      alert('請先選擇商品');
      return;
    }

    const scheduledDateTime = new Date(selectedDate);
    scheduledDateTime.setHours(selectedTime.getHours());
    scheduledDateTime.setMinutes(selectedTime.getMinutes());
    scheduledDateTime.setSeconds(0);

    const task = createScheduledTask(selectedProduct.id, scheduledDateTime);
    onTaskCreated(task.id);
    
    setTaskName('');
    onClose();
  };

  const showDateTimePicker = async () => {
    try {
      if (Platform.OS === 'android') {
        const { action, year, month, day } = await DatePickerAndroid.open({
          date: selectedDate
        });

        if (action !== DatePickerAndroid.dismissedAction) {
          const newDate = new Date(selectedDate);
          newDate.setFullYear(year, month, day);
          setSelectedDate(newDate);
        }
      }
    } catch ({ code, message }) {
      console.warn('Cannot open date picker', message);
    }
  };

  const showTimePicker = async () => {
    try {
      if (Platform.OS === 'android') {
        const { action, hour, minute } = await TimePickerAndroid.open({
          hour: selectedTime.getHours(),
          minute: selectedTime.getMinutes(),
          is24Hour: false
        });

        if (action !== TimePickerAndroid.dismissedAction) {
          const newTime = new Date(selectedTime);
          newTime.setHours(hour, minute);
          setSelectedTime(newTime);
        }
      }
    } catch ({ code, message }) {
      console.warn('Cannot open time picker', message);
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>設定自動搶購任務</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>選擇商品</Text>
              {selectedProduct ? (
                <View style={styles.selectedProduct}>
                  <Text style={styles.productName}>{selectedProduct.name}</Text>
                  <Text style={styles.productPrice}>${selectedProduct.price}</Text>
                </View>
              ) : (
                <Text style={styles.placeholder}>請先在主頁選擇商品</Text>
              )}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>任務名稱</Text>
              <TextInput
                style={styles.input}
                placeholder="輸入任務名稱"
                value={taskName}
                onChangeText={setTaskName}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>執行日期</Text>
              <TouchableOpacity
                style={styles.dateTimePicker}
                onPress={showDateTimePicker}
              >
                <Text style={styles.dateTimePickerText}>
                  {selectedDate.toLocaleDateString()}
                </Text>
                <MaterialIcons name="calendar-today" size={20} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>執行時間</Text>
              <TouchableOpacity
                style={styles.dateTimePicker}
                onPress={showTimePicker}
              >
                <Text style={styles.dateTimePickerText}>
                  {selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <MaterialIcons name="schedule" size={20} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>重試次數</Text>
              <Text style={styles.infoText}>當伺服器繁忙時，自動重試最多 10 次</Text>
            </View>

            <TouchableOpacity
              style={styles.scheduleButton}
              onPress={handleScheduleTask}
              disabled={!selectedProduct}
            >
              <Text style={styles.scheduleButtonText}>設定任務</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold'
  },
  form: {
    flex: 1
  },
  formGroup: {
    marginBottom: 20
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16
  },
  dateTimePicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  dateTimePickerText: {
    fontSize: 16
  },
  selectedProduct: {
    backgroundColor: '#e0f0ff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF'
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  productPrice: {
    fontSize: 14,
    color: '#007AFF',
    marginTop: 5
  },
  placeholder: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic'
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic'
  },
  scheduleButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20
  },
  scheduleButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white'
  }
});