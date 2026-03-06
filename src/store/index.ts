import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import tasksReducer from './slices/tasksSlice';
import productsReducer from './slices/productsSlice';
import settingsReducer from './slices/settingsSlice';

// Redux Persist 配置
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['tasks', 'products', 'settings'],
};

// 合併 reducers
const rootReducer = combineReducers({
  tasks: tasksReducer,
  products: productsReducer,
  settings: settingsReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

// 創建 store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

// 創建持久化 store
export const persistor = persistStore(store);

// TypeScript 類型
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;