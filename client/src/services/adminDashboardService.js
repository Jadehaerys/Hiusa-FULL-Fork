import api from './api';

export const getAdminDashboard = (params) => api.get('/admin/dashboard', { params, cache: false });

export const getOfficerDashboard = (params) => api.get('/officer/dashboard', { params, cache: false });
