import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
  Pressable
} from 'react-native';
import { useNotificationService } from '../services/NotificationService';
import { MaterialIcons } from 'react-native-vector-icons/MaterialIcons';

interface NotificationPanelProps {
  visible: boolean;
  onClose: () => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  visible,
  onClose
}) => {
  const { 
    getAllNotifications, 
    removeNotification, 
    clearAllNotifications,
    getUnreadCount 
  } = useNotificationService({
    onNotification: () => {}
  });

  const notifications = getAllNotifications();

  const handleClearAll = () => {
    clearAllNotifications();
    onClose();
  };

  const handleDeleteNotification = (notificationId: string) => {
    removeNotification(notificationId);
  };

  const renderNotificationItem = ({ item }: any) => {
    const getNotificationIcon = (type: string) => {
      switch (type) {
        case 'success':
          return <MaterialIcons name="check-circle" size={20} color="#32CD32" />;
        case 'error':
          return <MaterialIcons name="error" size={20} color="#FF4500" />;
        case 'info':
          return <MaterialIcons name="info" size={20} color="#007AFF" />;
        default:
          return <MaterialIcons name="notification" size={20} color="#666" />;
      }
    };

    return (
      <View style={styles.notificationItem}>
        <View style={styles.notificationIcon}>
          {getNotificationIcon(item.type)}
        </View>
        <View style={styles.notificationContent}>
          <Text style={styles.notificationTitle}>{item.title}</Text>
          <Text style={styles.notificationMessage}>{item.message}</Text>
          <Text style={styles.notificationTime}>
            {new Date(item.timestamp).toLocaleTimeString()}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteNotification(item.id)}
        >
          <MaterialIcons name="close" size={20} color="#666" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>通知</Text>
            <Text style={styles.unreadCount}>
              {getUnreadCount()} 條未讀
            </Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {notifications.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>沒有通知</Text>
            </View>
          ) : (
            <>
              <FlatList
                data={notifications}
                renderItem={renderNotificationItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
              />

              <TouchableOpacity
                style={styles.clearButton}
                onPress={handleClearAll}
              >
                <Text style={styles.clearButtonText}>清空所有通知</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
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
  unreadCount: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: 'bold'
  },
  listContent: {
    padding: 0
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  notificationIcon: {
    marginRight: 15,
    marginTop: 2
  },
  notificationContent: {
    flex: 1
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    marginTop: 5
  },
  notificationTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 5
  },
  deleteButton: {
    padding: 5
  },
  clearButton: {
    backgroundColor: '#FF4500',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white'
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  emptyText: {
    fontSize: 16,
    color: '#666'
  }
});