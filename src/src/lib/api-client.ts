// Real API Client for UPSTREAM Backend

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080';

export interface User {
  id: string;
  username: string;
  email?: string;
  avatar: string;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: string;
  roomId: string;
  authorId: string;
  author?: User;
  title: string;
  content: string;
  images: string[];
  votes: number;
  answerCount: number;
  answers?: Answer[];
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  id: string;
  postId: string;
  authorId: string;
  author?: User;
  content: string;
  votes: number;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  postCount: number;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  authorId: string;
  author?: User;
  content: string;
  replyTo?: string;
  gifUrl?: string;
  type: string;
  createdAt: string;
}

class APIClient {
  private baseURL = API_BASE_URL;
  private wsURL = WS_BASE_URL;
  private token: string | null = null;

  constructor() {
    // Load token from localStorage
    this.token = localStorage.getItem('auth_token');
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth
  async signup(email: string, password: string) {
    const data = await this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    return data;
  }

  async login(email: string, password: string) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    return data;
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error('Logout error:', error);
    }
    this.clearToken();
  }

  async getCurrentUser(): Promise<User> {
    return this.request('/auth/me');
  }

  // Rooms
  async getRooms(): Promise<Room[]> {
    return this.request('/rooms');
  }

  async getRoom(roomId: string): Promise<Room> {
    return this.request(`/rooms/${roomId}`);
  }

  async getRoomPosts(roomId: string): Promise<Post[]> {
    return this.request(`/rooms/${roomId}/posts`);
  }

  // Posts
  async createPost(data: {
    roomId: string;
    title: string;
    content: string;
    images?: string[];
  }): Promise<Post> {
    return this.request('/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPost(postId: string): Promise<Post> {
    return this.request(`/posts/${postId}`);
  }

  async createAnswer(postId: string, content: string): Promise<Answer> {
    return this.request(`/posts/${postId}/answers`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  }

  async votePost(postId: string, type: 'up' | 'down'): Promise<Post> {
    return this.request(`/posts/${postId}/vote`, {
      method: 'PUT',
      body: JSON.stringify({ type }),
    });
  }

  // Upload
  async uploadImage(file: File): Promise<{ url: string; filename: string; size: number }> {
    const formData = new FormData();
    formData.append('image', file);

    const headers: Record<string, string> = {};
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseURL}/uploads/image`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    return response.json();
  }

  // Users
  async getUser(userId: string): Promise<User> {
    return this.request(`/users/${userId}`);
  }

  async updateProfile(data: { username?: string; avatar?: string }): Promise<User> {
    return this.request('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // WebSocket
  createWebSocket(roomId: string): WebSocket {
    if (!this.token) {
      throw new Error('No authentication token');
    }
    return new WebSocket(`${this.wsURL}/ws?token=${this.token}&room=${roomId}`);
  }

  // Token management
  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  getToken() {
    return this.token;
  }

  isAuthenticated() {
    return !!this.token;
  }
}

export const apiClient = new APIClient();
export default apiClient;
