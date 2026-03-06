import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert
} from 'react-native';
import { useApp } from '../AppContext';
import { MaterialIcons } from 'react-native-vector-icons/MaterialIcons';

interface TaskItemProps {
  task: any;
  onExecute: () => void;
  onCancel: () => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onExecute, onCancel }) => {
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
        return '待執行';
      case 'running':
        return '執行中';
      case 'completed':
        return '已完成';
      case 'failed':
        return '失敗';
      default:
        return '未知';
    }
  };

  return (
    <View style={styles.taskCard}>
      <View style={styles.taskHeader}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(task.status) }]} />
        <View style={styles.taskInfo}>
          <Text style={styles.taskName}>{task.name}</Text>
          <Text style={styles.taskTime}>
            {new Date(task.scheduledTime).toLocaleString()}
          </Text>
        </View>
      </View>
      <View style={styles.taskFooter}>
        <Text style={styles.taskStatus}>{getStatusText(task.status)}</Text>
        <View style={styles.taskActions}>
          {task.status === 'pending' && (
            <TouchableOpacity onPress={onExecute}>
              <MaterialIcons name="play-arrow" size={20} color="#007AFF" />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={onCancel}>
            <MaterialIcons name="cancel" size={20} color="#FF4500" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export const TaskListScreen: React.FC = () => {
  const { 
    scheduledTasks, 
    getPendingTasks, 
    getRunningTasks, 
    cancelTask,
    onTaskComplete 
  } = useApp();

  const handleExecuteTask = (taskId: string) => {
    // 模拟立即执行任务
    const task = scheduledTasks.find(t => t.id === taskId);
    if (task) {
      onTaskComplete(taskId, true);
    }
  };

  const handleCancelTask = (taskId: string) => {
    Alert.alert(
      '確認取消',
      '確定要取消這個任務嗎？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '取消',
          style: 'destructive',
          onPress: () => cancelTask(taskId)
        }
      ]
    );
  };

  const renderTaskItem = ({ item }: any) => (
    <TaskItem
      task={item}
      onExecute={() => handleExecuteTask(item.id)}
      onCancel={() => handleCancelTask(item.id)}
    />
  );

  const pendingTasks = getPendingTasks();
  const runningTasks = getRunningTasks();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>自動任務</Text>
      </View>

      {runningTasks.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>執行中</Text>
          <FlatList
            data={runningTasks}
            renderItem={renderTaskItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      {pendingTasks.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>待執行</Text>
          <FlatList
            data={pendingTasks}
            renderItem={renderTaskItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      {scheduledTasks.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>沒有設定任務</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    padding: 20,
    backgroundColor: '#007AFF',
    alignItems: 'center'
  },
  title: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  section: { margin: 15 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333'
  },
  listContent: { padding: 0 },
  taskCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10
  },
  taskInfo: { flex: 1 },
  taskName: { fontSize: 16, fontWeight: 'bold' },
  taskTime: { fontSize: 12, color: '#666' },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  taskStatus: {
    fontSize: 14,
    color: '#666'
  },
  taskActions: {
    flexDirection: 'row',
    gap: 10
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  emptyText: { fontSize: 16, color: '#666' }
});