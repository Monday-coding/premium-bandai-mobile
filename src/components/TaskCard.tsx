import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface TaskCardProps {
  task: {
    id: string;
    name: string;
    type: string;
    status: string;
    product_id: string;
    created_at: string;
  };
  onPress?: () => void;
  onDelete?: () => void;
  onExecute?: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onPress, onDelete, onExecute }) => {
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

  const isPending = task.status === 'pending';

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(task.status) }]} />
        <View style={styles.taskInfo}>
          <Text style={styles.name} numberOfLines={1}>
            {task.name}
          </Text>
          <Text style={styles.type}>{task.type}</Text>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.status}>{getStatusText(task.status)}</Text>
        {isPending && onExecute && (
          <TouchableOpacity onPress={onExecute}>
            <Text style={styles.executeButton}>執行</Text>
          </TouchableOpacity>
        )}
        {onDelete && (
          <TouchableOpacity onPress={onDelete}>
            <Text style={styles.deleteButton}>刪除</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 2,
    marginRight: 12,
  },
  taskInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  type: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  status: {
    fontSize: 12,
    color: '#666',
  },
  deleteButton: {
    fontSize: 12,
    color: '#FF4500',
  },
});

export default TaskCard;