const API_BASE_URL = import.meta.env.VITE_API_URL;

const apiRequest = async (endpoint, options = {}, token = null) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return data;
};

export const registerUser = (payload) =>
  apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const loginUser = (payload) =>
  apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const getDoctors = () => apiRequest('/doctors', { method: 'GET' });

export const toggleDoctorAvailability = (doctorId, token) =>
  apiRequest(`/doctors/${doctorId}`, { method: 'PATCH' }, token);

export const bookAppointment = (payload, token) =>
  apiRequest(
    '/appointments',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );

export const getMyAppointments = (token) =>
  apiRequest('/appointments/my', { method: 'GET' }, token);

export const cancelAppointment = (appointmentId, token) =>
  apiRequest(`/appointments/${appointmentId}/cancel`, { method: 'PATCH' }, token);
