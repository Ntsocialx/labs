const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function api<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  const res = await fetch(url, options);
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson.error?.message) msg = errJson.error.message;
    } catch {
      // ignore json parse error
    }
    throw new ApiError(res.status, msg);
  }
  return res.json() as Promise<T>;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'STUDENT' | 'LAB_TUTOR' | 'LAB_TECHNICIAN' | 'ADMIN';
  studentNumber?: string | null;
  staffNumber?: string | null;
}

export interface LabSession {
  id: string;
  labId: string;
  tutorId: string;
  tutorName: string;
  signInAt: string;
  signOutAt?: string | null;
  status: 'ACTIVE' | 'CLOSED';
  notes?: string | null;
}

export interface ClassSchedule {
  id: string;
  labId: string;
  moduleCode: string;
  moduleName: string;
  lecturer: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
}

export interface LabWithStatus {
  id: string;
  code: string;
  name: string;
  building: string;
  capacity: number;
  status: 'AVAILABLE' | 'UNSTAFFED' | 'CLASS_IN_SESSION' | 'CLOSED_OUTSIDE_HOURS';
  statusReason: string;
  operatingHours: { open: string; close: string };
  activeSession: LabSession | null;
  currentClass: ClassSchedule | null;
  upcomingClass: ClassSchedule | null;
  openReportCount: number;
}

export interface EquipmentReport {
  id: string;
  labId: string;
  labCode: string;
  labName: string;
  reporterId: string;
  reporterName: string;
  assigneeId?: string | null;
  assigneeName?: string | null;
  assetTag: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
  resolvedAt?: string | null;
}

export async function fetchLabs(): Promise<LabWithStatus[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/labs`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch labs');
    const data = await res.json();
    return data.labs;
  } catch (err) {
    console.error('API Error fetchLabs:', err);
    throw err;
  }
}

export async function startLabSession(token: string, labCode: string, notes?: string): Promise<LabSession> {
  const res = await fetch(`${API_BASE_URL}/sessions/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ labCode, notes }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Failed to start session');
  return data.session;
}

export async function endLabSession(token: string, labCode: string): Promise<LabSession> {
  const res = await fetch(`${API_BASE_URL}/sessions/end`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ labCode }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Failed to end session');
  return data.session;
}

export async function createEquipmentReport(
  token: string,
  labCode: string,
  assetTag: string,
  description: string,
): Promise<EquipmentReport> {
  const res = await fetch(`${API_BASE_URL}/reports`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ labCode, assetTag, description }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Failed to submit report');
  return data.report;
}

export async function fetchEquipmentReports(token: string, status?: string): Promise<EquipmentReport[]> {
  const url = new URL(`${API_BASE_URL}/reports`);
  if (status && status !== 'ALL') {
    url.searchParams.append('status', status);
  }
  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch reports');
  return data.reports;
}

export async function updateReportStatus(
  token: string,
  reportId: string,
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED',
): Promise<EquipmentReport> {
  const res = await fetch(`${API_BASE_URL}/reports/${reportId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Failed to update report status');
  return data.report;
}

export async function loginUser(email: string, password: string = 'password123'): Promise<{ token: string; user: User }> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Login failed');
  return { token: data.token, user: data.user };
}
