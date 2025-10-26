const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { params, ...fetchOptions } = options;

    let url = `${this.baseUrl}${endpoint}`;

    if (params) {
      const queryString = new URLSearchParams(params).toString();
      url += `?${queryString}`;
    }

    const response = await fetch(url, {
      ...fetchOptions,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', params });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  async uploadFile<T>(endpoint: string, file: File, additionalData?: Record<string, string>): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, value);
      });
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || 'Upload failed');
    }

    return response.json();
  }
}

export const apiClient = new ApiClient(API_URL);

// Auth API
export const authApi = {
  signup: (email: string, password: string, displayName: string) =>
    apiClient.post('/api/auth/signup', { email, password, displayName }),
  login: (email: string, password: string) =>
    apiClient.post('/api/auth/login', { email, password }),
  logout: () => apiClient.post('/api/auth/logout'),
  getMe: () => apiClient.get('/api/auth/me'),
};

// Workspaces API
export const workspacesApi = {
  create: (name: string, domain?: string) =>
    apiClient.post('/api/workspaces', { name, domain }),
  list: () => apiClient.get('/api/workspaces'),
  get: (id: string) => apiClient.get(`/api/workspaces/${id}`),
  getMembers: (id: string) => apiClient.get(`/api/workspaces/${id}/members`),
  invite: (id: string, email: string, role?: string) =>
    apiClient.post(`/api/workspaces/${id}/invite`, { email, role }),
};

// Channels API
export const channelsApi = {
  create: (workspaceId: string, data: any) =>
    apiClient.post(`/api/workspaces/${workspaceId}/channels`, data),
  list: (workspaceId: string) =>
    apiClient.get(`/api/workspaces/${workspaceId}/channels`),
  get: (id: string) => apiClient.get(`/api/channels/${id}`),
  join: (id: string) => apiClient.post(`/api/channels/${id}/join`),
  leave: (id: string) => apiClient.post(`/api/channels/${id}/leave`),
  update: (id: string, data: any) => apiClient.put(`/api/channels/${id}`, data),
  markAsRead: (id: string) => apiClient.post(`/api/channels/${id}/read`),
  getMembers: (id: string) => apiClient.get(`/api/channels/${id}/members`),
};

// Messages API
export const messagesApi = {
  list: (channelId: string, limit?: number, before?: string) =>
    apiClient.get(`/api/channels/${channelId}/messages`, {
      ...(limit && { limit: limit.toString() }),
      ...(before && { before }),
    }),
  create: (channelId: string, text: string, parentMessageId?: string) =>
    apiClient.post(`/api/channels/${channelId}/messages`, { text, parentMessageId }),
  update: (id: string, text: string) =>
    apiClient.put(`/api/messages/${id}`, { text }),
  delete: (id: string) => apiClient.delete(`/api/messages/${id}`),
  addReaction: (id: string, emoji: string) =>
    apiClient.post(`/api/messages/${id}/reactions`, { emoji }),
  removeReaction: (id: string, emoji: string) =>
    apiClient.delete(`/api/messages/${id}/reactions/${emoji}`),
  getThread: (id: string) => apiClient.get(`/api/messages/${id}/thread`),
  pin: (id: string) => apiClient.post(`/api/messages/${id}/pin`),
  unpin: (id: string) => apiClient.delete(`/api/messages/${id}/pin`),
};

// DM API
export const dmApi = {
  createOrGet: (workspaceId: string, userIds: string[]) =>
    apiClient.post('/api/dm', { workspaceId, userIds }),
  list: (workspaceId: string) =>
    apiClient.get(`/api/workspaces/${workspaceId}/dm`),
  getMessages: (groupId: string, limit?: number, before?: string) =>
    apiClient.get(`/api/dm/${groupId}/messages`, {
      ...(limit && { limit: limit.toString() }),
      ...(before && { before }),
    }),
  sendMessage: (groupId: string, text: string) =>
    apiClient.post(`/api/dm/${groupId}/messages`, { text }),
};

// Files API
export const filesApi = {
  upload: (file: File, workspaceId: string) =>
    apiClient.uploadFile('/api/files/upload', file, { workspaceId }),
  getDownloadUrl: (id: string) => apiClient.get(`/api/files/${id}/download`),
  delete: (id: string) => apiClient.delete(`/api/files/${id}`),
};

// Search API
export const searchApi = {
  search: (query: string, workspaceId: string, filters?: any) =>
    apiClient.get('/api/search', {
      q: query,
      workspace: workspaceId,
      ...filters,
    }),
};

// Users API
export const usersApi = {
  update: (id: string, data: any) => apiClient.put(`/api/users/${id}`, data),
  uploadAvatar: (file: File) =>
    apiClient.uploadFile('/api/users/avatar', file),
  getWorkspaceUsers: (workspaceId: string) =>
    apiClient.get(`/api/workspaces/${workspaceId}/users`),
};
