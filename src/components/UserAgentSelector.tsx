import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  Pressable
} from 'react-native';
import { useUserAgentManager } from '../services/UserAgentManager';
import { MaterialIcons } from 'react-native-vector-icons/MaterialIcons';

interface UserAgentSelectorProps {
  visible: boolean;
  onClose: () => void;
  onUserAgentSelect: (userAgent: string) => void;
}

export const UserAgentSelector: React.FC<UserAgentSelectorProps> = ({
  visible,
  onClose,
  onUserAgentSelect
}) => {
  const { 
    userAgents, 
    switchUserAgent, 
    addCustomUserAgent,
    getCurrentUserAgent,
    getAllUserAgents
  } = useUserAgentManager({
    onUserAgentChange: onUserAgentSelect
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [customUserAgent, setCustomUserAgent] = useState('');
  const [customDescription, setCustomDescription] = useState('');

  const handleAddUserAgent = () => {
    if (!customUserAgent || !customDescription) {
      alert('請填寫 User Agent 和描述');
      return;
    }

    addCustomUserAgent(customUserAgent, customDescription);
    setCustomUserAgent('');
    setCustomDescription('');
    setShowAddForm(false);
    alert('User Agent 已添加');
  };

  const handleSelectUserAgent = (userAgent: string) => {
    switchUserAgent(userAgent);
    onClose();
  };

  const renderUserAgentItem = ({ item }: any) => (
    <TouchableOpacity
      style={[
        styles.userAgentItem,
        getCurrentUserAgent() === item.userAgent && styles.selectedUserAgent
      ]}
      onPress={() => handleSelectUserAgent(item.userAgent)}
    >
      <View style={styles.userAgentInfo}>
        <Text style={styles.userAgentText}>{item.userAgent}</Text>
        <Text style={styles.userAgentDescription}>{item.description}</Text>
      </View>
    </TouchableOpacity>
  );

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
            <Text style={styles.title}>選擇 User Agent</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddForm(!showAddForm)}
          >
            <Text style={styles.addButtonText}>
              {showAddForm ? '取消添加' : '+ 自定義 User Agent'}
            </Text>
          </TouchableOpacity>

          {showAddForm && (
            <View style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="User Agent 字符串"
                value={customUserAgent}
                onChangeText={setCustomUserAgent}
                multiline
              />
              <TextInput
                style={styles.input}
                placeholder="描述（如：iPhone 12）"
                value={customDescription}
                onChangeText={setCustomDescription}
              />
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleAddUserAgent}
              >
                <Text style={styles.saveButtonText}>保存 User Agent</Text>
              </TouchableOpacity>
            </View>
          )}

          <FlatList
            data={getAllUserAgents()}
            renderItem={renderUserAgentItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>沒有 User Agent，請添加</Text>
              </View>
            }
          />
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
    fontSize: 14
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
  userAgentItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  selectedUserAgent: {
    backgroundColor: '#e0f0ff',
    borderRadius: 8
  },
  userAgentInfo: {
    flexDirection: 'column'
  },
  userAgentText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5
  },
  userAgentDescription: {
    fontSize: 16,
    fontWeight: 'bold'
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