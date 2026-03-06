import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../types';
import TaskCard from '../components/TaskCard';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { store } from '../store';
import { fetchTasks, deleteTask, executeTask } from '../store/slices/tasksSlice';

// Types
import { StackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<StackParamList>;

const TaskScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const action = fetchTasks();
      store.dispatch(action);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  const handleDeleteTask = (taskId: string) => {
    Alert.alert(
      '確認刪除',
      '確定要刪除這個任務嗎？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '刪除',
          style: 'destructive',
          onPress: async () => {
            try {
              const action = deleteTask(taskId);
              store.dispatch(action);
            } catch (error) {
              console.error('Failed to delete task:', error);
            }
          },
        },
      ]
    );
  };

  const handleExecuteTask = (taskId: string) => {
    Alert.alert(
      '確認執行',
      '確定要立即執行這個任務嗎？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '執行',
          style: 'default',
          onPress: async () => {
            try {
              const action = executeTask(taskId);
              store.dispatch(action);
            } catch (error) {
              console.error('Failed to execute task:', error);
            }
          },
        },
      ]
    );
  };

  const renderTaskItem = ({ item }: { item: Task }) => (
    <TaskCard
      task={item}
      onDelete={() => handleDeleteTask(item.id)}
      onExecute={() => handleExecuteTask(item.id)}
    />
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FFA500';
      case 'running':
        return '#00BFFF';
      case 'completed':
        return '#32CD32';
      case 'failed':
        return '#FF4500';
      default:
        return '#999';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待處理';
      case 'running':
        return '執行中';
      case 'completed':
        return '已完成';
      case 'failed':
        return '失敗';
      default:
        return status;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>任務管理</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddTask')}
        >
          <Ionicons name="add" size={24} color="#fff" />
          <Text style={styles.addButtonText}>新任務</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <LoadingSpinner text="加載任務中..." />
      ) : (
        <FlatList
          data={tasks}
          renderItem={renderTaskItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="list-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>沒有任務</Text>
              <Text style={styles.emptySubtext}>點擊右上角創建新任務</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#007AFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  listContent: {
    padding: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
});

export default TaskScreen;