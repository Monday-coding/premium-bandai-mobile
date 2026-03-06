import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Theme {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent: string;
  };
}

interface ThemeManagerProps {
  onThemeChange: (theme: Theme) => void;
}

export const useThemeManager = ({ onThemeChange }: ThemeManagerProps) => {
  const [currentTheme, setCurrentTheme] = useState<Theme | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);

  const DEFAULT_THEMES = [
    {
      name: '经典蓝',
      colors: {
        primary: '#007AFF',
        secondary: '#5856D6',
        background: '#F5F5F5',
        text: '#333333',
        accent: '#FF9500'
      }
    },
    {
      name: '暗黑模式',
      colors: {
        primary: '#1C1C1E',
        secondary: '#2C2C2E',
        background: '#000000',
        text: '#FFFFFF',
        accent: '#FF9500'
      }
    },
    {
      name: '绿色主题',
      colors: {
        primary: '#34C759',
        secondary: '#30D158',
        background: '#F0F8F0',
        text: '#333333',
        accent: '#FFCC00'
      }
    },
    {
      name: '紫色主题',
      colors: {
        primary: '#AF52DE',
        secondary: '#9C27B0',
        background: '#F5F0FF',
        text: '#333333',
        accent: '#FF4081'
      }
    }
  ];

  // 加载主题数据
  useEffect(() => {
    loadThemes();
  }, []);

  const loadThemes = async () => {
    try {
      const storedThemes = await AsyncStorage.getItem('premium_bandai_themes');
      if (storedThemes) {
        const themesData = JSON.parse(storedThemes);
        setThemes(themesData);
        setCurrentTheme(themesData[0] || DEFAULT_THEMES[0]);
        onThemeChange(themesData[0] || DEFAULT_THEMES[0]);
      } else {
        setThemes(DEFAULT_THEMES);
        setCurrentTheme(DEFAULT_THEMES[0]);
        onThemeChange(DEFAULT_THEMES[0]);
      }
    } catch (error) {
      console.error('加載主題失敗:', error);
      setThemes(DEFAULT_THEMES);
      setCurrentTheme(DEFAULT_THEMES[0]);
      onThemeChange(DEFAULT_THEMES[0]);
    }
  };

  // 保存主题
  const saveThemes = async (themesData: Theme[]) => {
    try {
      await AsyncStorage.setItem('premium_bandai_themes', JSON.stringify(themesData));
      setThemes(themesData);
    } catch (error) {
      console.error('保存主題失敗:', error);
    }
  };

  // 切换主题
  const switchTheme = (themeName: string) => {
    const theme = themes.find(t => t.name === themeName);
    if (theme) {
      setCurrentTheme(theme);
      onThemeChange(theme);
    }
  };

  // 添加自定义主题
  const addCustomTheme = (theme: Theme) => {
    const newThemes = [...themes, theme];
    saveThemes(newThemes);
  };

  // 删除主题
  const deleteTheme = (themeName: string) => {
    const newThemes = themes.filter(t => t.name !== themeName);
    saveThemes(newThemes);
  };

  // 获取当前主题
  const getCurrentTheme = () => {
    return currentTheme;
  };

  // 获取所有主题
  const getAllThemes = () => {
    return themes;
  };

  return {
    currentTheme,
    themes,
    switchTheme,
    addCustomTheme,
    deleteTheme,
    getCurrentTheme,
    getAllThemes
  };
};