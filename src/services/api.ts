import axios, { AxiosInstance, AxiosError } from 'axios';
import { Product, Task } from '../types';

class APIService {
  private client: AxiosInstance;
  private baseURL: string;

  constructor(baseURL: string = 'http://localhost:3000') {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 請求攔截器
    this.client.interceptors.request.use(
      (config) => {
        // 可以在這裡添加 token
        return config;
      },
      (error) => Promise.reject(error)
    );

    // 響應攔截器
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // 商品相關 API
  async getProducts(limit: number = 20, offset: number = 0): Promise<Product[]> {
    try {
      const response = await this.client.get('/products', {
        params: { limit, offset },
      });
      return response.data;
    } catch (error) {
      console.error('Failed to fetch products:', error);
      throw error;
    }
  }

  async getProduct(id: string): Promise<Product> {
    try {
      const response = await this.client.get(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch product:', error);
      throw error;
    }
  }

  async searchProducts(query: string): Promise<Product[]> {
    try {
      const response = await this.client.get('/search', {
        params: { q: query },
      });
      return response.data;
    } catch (error) {
      console.error('Failed to search products:', error);
      throw error;
    }
  }

  async getCategories(): Promise<string[]> {
    try {
      const response = await this.client.get('/categories');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      throw error;
    }
  }

  // 任務相關 API
  async getTasks(): Promise<Task[]> {
    try {
      const response = await this.client.get('/tasks');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
      throw error;
    }
  }

  async createTask(task: Partial<Task>): Promise<Task> {
    try {
      const response = await this.client.post('/tasks', task);
      return response.data;
    } catch (error) {
      console.error('Failed to create task:', error);
      throw error;
    }
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    try {
      const response = await this.client.patch(`/tasks/${id}`, updates);
      return response.data;
    } catch (error) {
      console.error('Failed to update task:', error);
      throw error;
    }
  }

  async deleteTask(id: string): Promise<void> {
    try {
      await this.client.delete(`/tasks/${id}`);
    } catch (error) {
      console.error('Failed to delete task:', error);
      throw error;
    }
  }

  async getTaskStatus(id: string): Promise<{ status: string }> {
    try {
      const response = await this.client.get(`/tasks/${id}/status`);
      return response.data;
    } catch (error) {
      console.error('Failed to get task status:', error);
      throw error;
    }
  }

  // 購物車相關 API
  async getCart(): Promise<any[]> {
    try {
      const response = await this.client.get('/cart');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      throw error;
    }
  }

  async addToCart(productId: string, quantity: number = 1): Promise<void> {
    try {
      await this.client.post('/cart/add', {
        productId,
        quantity,
      });
    } catch (error) {
      console.error('Failed to add to cart:', error);
      throw error;
    }
  }

  async removeFromCart(itemId: string): Promise<void> {
    try {
      await this.client.delete(`/cart/${itemId}`);
    } catch (error) {
      console.error('Failed to remove from cart:', error);
      throw error;
    }
  }

  async clearCart(): Promise<void> {
    try {
      await this.client.delete('/cart');
    } catch (error) {
      console.error('Failed to clear cart:', error);
      throw error;
    }
  }

  // 訂單相關 API
  async getOrders(): Promise<any[]> {
    try {
      const response = await this.client.get('/orders');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      throw error;
    }
  }

  async createOrder(orderData: any): Promise<any> {
    try {
      const response = await this.client.post('/checkout', orderData);
      return response.data;
    } catch (error) {
      console.error('Failed to create order:', error);
      throw error;
    }
  }
}

// 創建單例實例
const apiService = new APIService();

export default apiService;