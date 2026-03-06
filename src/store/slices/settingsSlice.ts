import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SettingsState {
  notificationsEnabled: boolean;
  autoCheckEnabled: boolean;
  notificationSound: boolean;
  darkMode: boolean;
  language: string;
}

const initialState: SettingsState = {
  notificationsEnabled: true,
  autoCheckEnabled: true,
  notificationSound: true,
  darkMode: false,
  language: 'en',
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setNotificationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.notificationsEnabled = action.payload;
    },
    setAutoCheckEnabled: (state, action: PayloadAction<boolean>) => {
      state.autoCheckEnabled = action.payload;
    },
    setNotificationSound: (state, action: PayloadAction<boolean>) => {
      state.notificationSound = action.payload;
    },
    setDarkMode: (state, action: PayloadAction<boolean>) => {
      state.darkMode = action.payload;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
    },
  },
});

export const {
  setNotificationsEnabled,
  setAutoCheckEnabled,
  setNotificationSound,
  setDarkMode,
  setLanguage,
} = settingsSlice.actions;

export default settingsSlice.reducer;