import { API_BASE_URL } from '../config';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

const parseResponse = async (res, fallbackMessage) => {
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }
  if (!res.ok) {
    const message =
      data?.message ||
      (data && typeof data === 'object' ? Object.values(data).join(', ') : null) ||
      fallbackMessage;
    throw new Error(message);
  }
  return data;
};

export async function getAdminStats() {
  const res = await fetch(`${API_BASE_URL}/api/admin/stats`, {
    credentials: 'include',
    headers: getAuthHeaders(),
  });
  return parseResponse(res, 'Failed to fetch admin statistics');
}

export async function getAdminJobs({ keyword = '', status = '', page = 0, size = 100 } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('size', String(size));
  if (keyword.trim()) params.set('keyword', keyword.trim());
  if (status) params.set('status', status);

  const res = await fetch(`${API_BASE_URL}/api/admin/jobs?${params.toString()}`, {
    credentials: 'include',
    headers: getAuthHeaders(),
  });
  return parseResponse(res, 'Failed to fetch jobs');
}

export async function updateAdminJob(jobId, payload) {
  const res = await fetch(`${API_BASE_URL}/api/admin/jobs/${jobId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(res, 'Failed to update job');
}

export async function updateAdminJobStatus(jobId, status) {
  const res = await fetch(
    `${API_BASE_URL}/api/admin/jobs/${jobId}/status?status=${encodeURIComponent(status)}`,
    {
      method: 'PUT',
      credentials: 'include',
      headers: getAuthHeaders(),
    }
  );
  return parseResponse(res, 'Failed to update job status');
}

export async function deleteAdminJob(jobId) {
  const res = await fetch(`${API_BASE_URL}/api/admin/jobs/${jobId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: getAuthHeaders(),
  });
  return parseResponse(res, 'Failed to delete job');
}

export async function getAdminUsers({ keyword = '', userType = '', page = 0, size = 100 } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('size', String(size));
  if (keyword.trim()) params.set('keyword', keyword.trim());
  if (userType) params.set('userType', userType.toUpperCase());

  const res = await fetch(`${API_BASE_URL}/api/admin/users?${params.toString()}`, {
    credentials: 'include',
    headers: getAuthHeaders(),
  });
  return parseResponse(res, 'Failed to fetch users');
}

export async function updateAdminUser(userId, payload) {
  const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(res, 'Failed to update user');
}

export async function deleteAdminUser(userId) {
  const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: getAuthHeaders(),
  });
  return parseResponse(res, 'Failed to delete user');
}
