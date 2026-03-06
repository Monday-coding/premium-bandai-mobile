import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
  FlatList
} from 'react-native';
import { useAccountManager } from '../services/AccountManager';
import { MaterialIcons } from 'react-native-vector-icons/MaterialIcons';

interface AccountSelectorProps {
  visible: boolean;
  onClose: () => void;
  onAccountSelect: (accountId: string) => void;
}

export const AccountSelector: React.FC<AccountSelectorProps> = ({
  visible,
  onClose,
  onAccountSelect
}) => {
  const { 
    accounts, 
    addAccount, 
    loginAccount, 
    deleteAccount,
    accountExists 
  } = useAccountManager({
    onAccountLogin: onAccountSelect,
    onAccountLogout: () => {}
  });

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddAccount = async () => {
    if (!username || !password) {
      Alert.alert('錯誤', '請填寫用戶名和密碼');
      return;
    }

    if (accountExists(username)) {
      Alert.alert('錯誤', '該用戶名已存在');
      return;
    }

    await addAccount(username, password);
    setUsername('');
    setPassword('');
    setShowAddForm(false);
    Alert.alert('成功', '帳號已添加');
  };

  const handleLogin = (accountId: string) => {
    loginAccount(accountId);
    onClose();
  };

  const handleDelete = (accountId: string) => {
    Alert.alert(
      '確認刪除',
      '確定要刪除這個帳號嗎？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '刪除',
          style: 'destructive',
          onPress: () => deleteAccount(accountId)
        }
      ]
    );
  };

  const renderAccountItem = ({ item }: any) => (
    <View style={styles.accountItem}>
      <View style={styles.accountInfo}>
        <Text style={styles.accountUsername}>{item.username}</Text>
        <Text style={styles.accountStatus}>
          {item.isLoggedIn ? '✅ 已登錄' : '❌ 未登錄'}
        </Text>
      </View>
      <View style={styles.accountActions}>
        {!item.isLoggedIn && (
          <TouchableOpacity onPress={() => handleLogin(item.id)}>
            <MaterialIcons name="login" size={20} color="#007AFF" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => handleDelete(item.id)}>
          <MaterialIcons name="delete" size={20} color="#FF4500" />
        </TouchableOpacity>
      </View>
    </View>
  );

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
            <Text style={styles.title}>帳號管理</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddForm(!showAddForm)}
          >
            <Text style={styles.addButtonText}>
              {showAddForm ? '取消添加' : '+ 添加新帳號'}
            </Text>
          </TouchableOpacity>

          {showAddForm && (
            <View style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="用戶名"
                value={username}
                onChangeText={setUsername}
              />
              <TextInput
                style={styles.input}
                placeholder="密碼"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleAddAccount}
              >
                <Text style={styles.saveButtonText}>保存帳號</Text>
              </TouchableOpacity>
            </View>
          )}

          <FlatList
            data={accounts}
            renderItem={renderAccountItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>沒有帳號，請添加</Text>
              </View>
            }
          />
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
  addButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white'
  },
  form: {
    marginBottom: 20
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 10,
    fontSize: 16
  },
  saveButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white'
  },
  listContent: {
    padding: 0
  },
  accountItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  accountInfo: {
    flex: 1
  },
  accountUsername: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  accountStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 5
  },
  accountActions: {
    flexDirection: 'row',
    gap: 15
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 16,
    color: '#666'
  }
});