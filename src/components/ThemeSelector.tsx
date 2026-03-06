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
import { useThemeManager } from '../services/ThemeManager';
import { MaterialIcons } from 'react-native-vector-icons/MaterialIcons';

interface ThemeSelectorProps {
  visible: boolean;
  onClose: () => void;
  onThemeSelect: (theme: any) => void;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  visible,
  onClose,
  onThemeSelect
}) => {
  const { themes, switchTheme, addCustomTheme } = useThemeManager({
    onThemeChange: onThemeSelect
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [customThemeName, setCustomThemeName] = useState('');
  const [customThemePrimary, setCustomThemePrimary] = useState('#007AFF');
  const [customThemeSecondary, setCustomThemeSecondary] = useState('#5856D6');

  const handleAddTheme = () => {
    if (!customThemeName) {
      alert('請輸入主題名稱');
      return;
    }

    const newTheme: Theme = {
      name: customThemeName,
      colors: {
        primary: customThemePrimary,
        secondary: customThemeSecondary,
        background: '#F5F5F5',
        text: '#333333',
        accent: '#FF9500'
      }
    };

    addCustomTheme(newTheme);
    setCustomThemeName('');
    setShowAddForm(false);
    alert('主題已添加');
  };

  const renderThemeItem = ({ item }: any) => (
    <TouchableOpacity
      style={[
        styles.themeItem,
        currentTheme?.name === item.name && styles.selectedTheme
      ]}
      onPress={() => {
        switchTheme(item.name);
        onClose();
      }}
    >
      <View style={[styles.themeColor, { backgroundColor: item.colors.primary }]}>
      </View>
      <Text style={styles.themeName}>{item.name}</Text>
    </TouchableOpacity>
  );

  const { currentTheme } = useThemeManager({
    onThemeChange: () => {}
  });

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
            <Text style={styles.title}>選擇主題</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddForm(!showAddForm)}
          >
            <Text style={styles.addButtonText}>
              {showAddForm ? '取消添加' : '+ 自定義主題'}
            </Text>
          </TouchableOpacity>

          {showAddForm && (
            <View style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="主題名稱"
                value={customThemeName}
                onChangeText={setCustomThemeName}
              />
              <View style={styles.colorPicker}>
                <Text style={styles.colorLabel}>主色</Text>
                <View style={[styles.colorPreview, { backgroundColor: customThemePrimary }]}>
                </View>
                <TouchableOpacity
                  style={styles.colorButton}
                  onPress={() => {}}
                >
                  <Text style={styles.colorButtonText}>選擇顏色</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.colorPicker}>
                <Text style={styles.colorLabel}>次色</Text>
                <View style={[styles.colorPreview, { backgroundColor: customThemeSecondary }]}>
                </View>
                <TouchableOpacity
                  style={styles.colorButton}
                  onPress={() => {}}
                >
                  <Text style={styles.colorButtonText}>選擇顏色</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleAddTheme}
              >
                <Text style={styles.saveButtonText}>保存主題</Text>
              </TouchableOpacity>
            </View>
          )}

          <FlatList
            data={themes}
            renderItem={renderThemeItem}
            keyExtractor={(item) => item.name}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>沒有主題，請添加</Text>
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
    marginBottom: 15,
    fontSize: 16
  },
  colorPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15
  },
  colorLabel: {
    fontSize: 16,
    marginRight: 10
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10
  },
  colorButton: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 8
  },
  colorButtonText: {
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
  themeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  selectedTheme: {
    backgroundColor: '#e0f0ff',
    borderRadius: 8
  },
  themeColor: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 15
  },
  themeName: {
    fontSize: 16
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