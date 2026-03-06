// 基礎類型
export interface Task {
  id: string;
  name: string;
  product_id: string;
  quantity: number;
  status: 'pending' | 'running' | 'completed' | 'failed';
  created_at: string;
  completed_at?: string;
  error_message?: string;
  result?: any;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock_status: string;
}

export interface AddTaskFormData {
  name: string;
  product_id: string;
  quantity: number;
}
