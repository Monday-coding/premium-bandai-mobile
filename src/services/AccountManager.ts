import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Account {
  id: string;
  username: string;
  password: string;
  isLoggedIn: boolean;
  lastLogin: string | null;
}

interface AccountManagerProps {
  onAccountLogin: (accountId: string) => void;
  onAccountLogout: (accountId: string) => void;
}

export const useAccountManager = ({ onAccountLogin, onAccountLogout }: AccountManagerProps) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [currentAccount, setCurrentAccount] = useState<string | null>(null);

  // 加载账号数据
  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const storedAccounts = await AsyncStorage.getItem('premium_bandai_accounts');
      if (storedAccounts) {
        const accountsData = JSON.parse(storedAccounts);
        setAccounts(accountsData);
        
        // 设置当前登录账号
        const loggedInAccount = accountsData.find((acc: Account) => acc.isLoggedIn);
        if (loggedInAccount) {
          setCurrentAccount(loggedInAccount.id);
          onAccountLogin(loggedInAccount.id);
        }
      }
    } catch (error) {
      console.error('加載帳號失敗:', error);
    }
  };

  // 保存账号数据
  const saveAccounts = async (accountsData: Account[]) => {
    try {
      await AsyncStorage.setItem('premium_bandai_accounts', JSON.stringify(accountsData));
    } catch (error) {
      console.error('保存帳號失敗:', error);
    }
  };

  // 添加新账号
  const addAccount = async (username: string, password: string) => {
    const newAccount: Account = {
      id: Date.now().toString(),
      username,
      password,
      isLoggedIn: false,
      lastLogin: null
    };

    const newAccounts = [...accounts, newAccount];
    setAccounts(newAccounts);
    await saveAccounts(newAccounts);
    return newAccount;
  };

  // 登录账号
  const loginAccount = async (accountId: string) => {
    const updatedAccounts = accounts.map(acc => ({
      ...acc,
      isLoggedIn: acc.id === accountId,
      lastLogin: new Date().toISOString()
    }));

    setAccounts(updatedAccounts);
    setCurrentAccount(accountId);
    await saveAccounts(updatedAccounts);
    onAccountLogin(accountId);
  };

  // 登出账号
  const logoutAccount = async (accountId: string) => {
    const updatedAccounts = accounts.map(acc => ({
      ...acc,
      isLoggedIn: false
    }));

    setAccounts(updatedAccounts);
    if (currentAccount === accountId) {
      setCurrentAccount(null);
    }
    await saveAccounts(updatedAccounts);
    onAccountLogout(accountId);
  };

  // 删除账号
  const deleteAccount = async (accountId: string) => {
    const updatedAccounts = accounts.filter(acc => acc.id !== accountId);
    setAccounts(updatedAccounts);
    if (currentAccount === accountId) {
      setCurrentAccount(null);
    }
    await saveAccounts(updatedAccounts);
  };

  // 获取当前登录账号
  const getCurrentAccount = () => {
    return accounts.find(acc => acc.isLoggedIn) || null;
  };

  // 获取所有账号
  const getAllAccounts = () => {
    return accounts;
  };

  // 检查账号是否存在
  const accountExists = (username: string) => {
    return accounts.some(acc => acc.username === username);
  };

  return {
    accounts,
    currentAccount,
    addAccount,
    loginAccount,
    logoutAccount,
    deleteAccount,
    getCurrentAccount,
    getAllAccounts,
    accountExists
  };
};