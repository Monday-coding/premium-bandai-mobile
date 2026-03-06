import { useState, useEffect } from 'react';
import { Toast } from 'react-native-toast-message';
import { useApp } from '../AppContext';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info';
  timestamp: Date;
}

interface NotificationServiceProps {
  onNotification: (notification: Notification) => void;
}

export const useNotificationService = ({ onNotification }: NotificationServiceProps) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { getCurrentAccount } = useApp();

  // 显示成功通知
  const showSuccess = (title: string, message: string) => {
    const notification: Notification = {
      id: Date.now().toString(),
      title,
      message,
      type: 'success',
      timestamp: new Date()
    };

    setNotifications(prev => [...prev, notification]);
    onNotification(notification);
    
    // 显示 Toast 通知
    Toast.show({
      type: 'success',
      text1: title,
      text2: message,
      visibilityTime: 4000,
      position: 'top'
    });
  };

  // 显示错误通知
  const showError = (title: string, message: string) => {
    const notification: Notification = {
      id: Date.now().toString(),
      title,
      message,
      type: 'error',
      timestamp: new Date()
    };

    setNotifications(prev => [...prev, notification]);
    onNotification(notification);
    
    // 显示 Toast 通知
    Toast.show({
      type: 'error',
      text1: title,
      text2: message,
      visibilityTime: 4000,
      position: 'top'
    });
  };

  // 显示信息通知
  const showInfo = (title: string, message: string) => {
    const notification: Notification = {
      id: Date.now().toString(),
      title,
      message,
      type: 'info',
      timestamp: new Date()
    };

    setNotifications(prev => [...prev, notification]);
    onNotification(notification);
    
    // 显示 Toast 通知
    Toast.show({
      type: 'info',
      text1: title,
      text2: message,
      visibilityTime: 4000,
      position: 'top'
    });
  };

  // 删除通知
  const removeNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
  };

  // 获取所有通知
  const getAllNotifications = () => {
    return notifications;
  };

  // 清空所有通知
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // 获取未读通知数量
  const getUnreadCount = () => {
    return notifications.length;
  };

  return {
    showSuccess,
    showError,
    showInfo,
    removeNotification,
    getAllNotifications,
    clearAllNotifications,
    getUnreadCount
  };
};