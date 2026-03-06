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

interface AccountItemProps {
  account: any;
  onLogin: () => void;
  onLogout: () => void;
  onDelete: () => void;
}

const AccountItem: React.FC<AccountItemProps> = ({ account, onLogin, onLogout, onDelete }) => {
  const getStatusText = (isLoggedIn: boolean) => {
    return isLoggedIn ? '已登錄' : '未登錄';
  };

  const getStatusColor = (isLoggedIn: boolean) => {
    return isLoggedIn ? '#32CD32' : '#FF4500';
  };

  return (
    <View style={styles.accountCard}>
      <View style={styles.accountHeader}>
        <Text style={styles.accountUsername}>{account.username}</Text>
        <View style={styles.accountStatusContainer}>
          <Text style={[styles.accountStatus, { color: getStatusColor(account.isLoggedIn) }]}>
            {getStatusText(account.isLoggedIn)}
          </Text>
        </View>
      </View>
      <View style={styles.accountActions}>
        {!account.isLoggedIn ? (
          <TouchableOpacity onPress={onLogin}>
            <MaterialIcons name="login" size={20} color="#007AFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={onLogout}>
            <MaterialIcons name="logout" size={20} color="#FF4500" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={onDelete}>
          <MaterialIcons name="delete" size={20} color="#FF4500" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export const AccountManagementScreen: React.FC = () => {
  const { 
    getAllAccounts, 
    loginAccount, 
    logoutAccount, 
    deleteAccount,
    addAccount,
    accountExists 
  } = useApp();

  const accounts = getAllAccounts();

  const handleLogin = (accountId: string) => {
    loginAccount(accountId);
  };

  const handleLogout = (accountId: string) => {
    logoutAccount(accountId);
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
    <AccountItem
      account={item}
      onLogin={() => handleLogin(item.id)}
      onLogout={() => handleLogout(item.id)}
      onDelete={() => handleDelete(item.id)}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>帳號管理</Text>
      </View>

      {accounts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>沒有帳號，請添加新帳號</Text>
        </View>
      ) : (
        <FlatList
          data={accounts}
          renderItem={renderAccountItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
        />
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
  listContent: { padding: 15 },
  accountCard: {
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
  accountHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  accountUsername: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  accountStatusContainer: {
    backgroundColor: '#f0f0f0',
    padding: 5,
    borderRadius: 12,
    paddingHorizontal: 10
  },
  accountStatus: {
    fontSize: 12,
    fontWeight: 'bold'
  },
  accountActions: {
    flexDirection: 'row',
    gap: 15
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  emptyText: { fontSize: 16, color: '#666' }
});