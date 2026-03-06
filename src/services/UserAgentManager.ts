import { useState, useEffect } from 'react';

interface UserAgent {
  id: string;
  userAgent: string;
  description: string;
  isDefault: boolean;
}

interface UserAgentManagerProps {
  onUserAgentChange: (userAgent: string) => void;
}

export const useUserAgentManager = ({ onUserAgentChange }: UserAgentManagerProps) => {
  const [userAgents, setUserAgents] = useState<UserAgent[]>([]);
  const [currentAgent, setCurrentAgent] = useState<string>('');

  const DEFAULT_USER_AGENTS = [
    {
      id: '1',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1',
      description: 'iPhone 12 Pro Max',
      isDefault: true
    },
    {
      id: '2',
      userAgent: 'Mozilla/5.0 (iPad; CPU iPad OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1',
      description: 'iPad Pro',
      isDefault: false
    },
    {
      id: '3',
      userAgent: 'Mozilla/5.0 (Linux; Android 10; SM-G973F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/86.0.4240.110 Mobile Safari/537.36',
      description: 'Samsung Galaxy S20',
      isDefault: false
    },
    {
      id: '4',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      description: 'MacBook Pro',
      isDefault: false
    },
    {
      id: '5',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      description: 'Windows PC',
      isDefault: false
    }
  ];

  // 加载 User Agent 数据
  useEffect(() => {
    loadUserAgents();
  }, []);

  const loadUserAgents = () => {
    const defaultAgent = DEFAULT_USER_AGENTS.find(agent => agent.isDefault);
    if (defaultAgent) {
      setCurrentAgent(defaultAgent.userAgent);
      onUserAgentChange(defaultAgent.userAgent);
    }
  };

  // 获取随机 User Agent
  const getRandomUserAgent = () => {
    const availableAgents = userAgents.filter(agent => !agent.isDefault);
    if (availableAgents.length === 0) return currentAgent;
    
    const randomIndex = Math.floor(Math.random() * availableAgents.length);
    return availableAgents[randomIndex].userAgent;
  };

  // 切换 User Agent
  const switchUserAgent = (userAgent: string) => {
    setCurrentAgent(userAgent);
    onUserAgentChange(userAgent);
  };

  // 添加自定义 User Agent
  const addCustomUserAgent = (userAgent: string, description: string) => {
    const newAgent: UserAgent = {
      id: Date.now().toString(),
      userAgent,
      description,
      isDefault: false
    };

    setUserAgents(prev => [...prev, newAgent]);
  };

  // 获取当前 User Agent
  const getCurrentUserAgent = () => {
    return currentAgent;
  };

  // 获取所有 User Agent
  const getAllUserAgents = () => {
    return userAgents;
  };

  return {
    userAgents,
    currentAgent,
    getRandomUserAgent,
    switchUserAgent,
    addCustomUserAgent,
    getCurrentUserAgent,
    getAllUserAgents
  };
};