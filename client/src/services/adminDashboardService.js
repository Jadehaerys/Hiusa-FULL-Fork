import api from './api';

export const getAdminDashboard = () => api.get('/admin/dashboard', { cache: false });

export const getOfficerDashboard = () => api.get('/officer/dashboard', { cache: false });
