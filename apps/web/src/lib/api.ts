import ky from 'ky';
import type { ApiResponse } from '@lowcode/shared-types';

const api = ky.create({
  prefixUrl: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  hooks: {
    beforeRequest: [
      (request) => {
        const token = localStorage.getItem('token');
        if (token) {
          request.headers.set('Authorization', `Bearer ${token}`);
        }
      },
    ],
    afterResponse: [
      async (_request, _options, response) => {
        if (response.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
      },
    ],
  },
});

export async function get<T>(path: string, searchParams?: Record<string, string>): Promise<ApiResponse<T>> {
  return api.get(path, { searchParams }).json<ApiResponse<T>>();
}

export async function post<T>(path: string, data?: unknown): Promise<ApiResponse<T>> {
  return api.post(path, { json: data }).json<ApiResponse<T>>();
}

export async function patch<T>(path: string, data?: unknown): Promise<ApiResponse<T>> {
  return api.patch(path, { json: data }).json<ApiResponse<T>>();
}

export async function del<T>(path: string): Promise<ApiResponse<T>> {
  return api.delete(path).json<ApiResponse<T>>();
}

export { api };
