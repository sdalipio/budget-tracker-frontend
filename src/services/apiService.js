import api from '../api/axiosInstance';

// ─── Auth ────────────────────────────────────────────────────
export const login = async (email, password) => {
  const res = await api.post('/auth/login', { email, password });
  localStorage.setItem('bt_token', res.data.token);
  return res.data;
};

export const getProfile = async () => {
  const res = await api.get('/auth/profile');
  return res.data;
};

export const updateProfile = async (updates) => {
  const res = await api.put('/auth/profile', updates);
  return res.data;
};

// ─── Projects ────────────────────────────────────────────────
export const getProjects = async () => {
  const res = await api.get('/projects');
  return res.data;
};

export const getProjectById = async (id) => {
  const res = await api.get(`/projects/${id}`);
  return res.data;
};

export const addProject = async (project) => {
  const res = await api.post('/projects', project);
  return res.data;
};

export const updateProject = async (id, updates) => {
  const res = await api.put(`/projects/${id}`, updates);
  return res.data;
};

export const deleteProject = async (id) => {
  await api.delete(`/projects/${id}`);
};

// ─── Workers ─────────────────────────────────────────────────
export const getWorkers = async () => {
  const res = await api.get('/workers');
  return res.data;
};

export const getWorkerById = async (id) => {
  const res = await api.get(`/workers/${id}`);
  return res.data;
};

export const addWorker = async (worker) => {
  const res = await api.post('/workers', worker);
  return res.data;
};

export const updateWorker = async (id, updates) => {
  const res = await api.put(`/workers/${id}`, updates);
  return res.data;
};

export const deleteWorker = async (id) => {
  await api.delete(`/workers/${id}`);
};

// ─── Expenses ────────────────────────────────────────────────
// Backend returns `totalAmount`; pages expect `amount` — normalize here.
const normalizeExpense = (e) => ({ ...e, amount: e.totalAmount ?? e.amount });

export const getExpenses = async () => {
  const res = await api.get('/expenses');
  return res.data.map(normalizeExpense);
};

export const getExpensesByProject = async (projectId) => {
  const res = await api.get('/expenses', { params: { projectId } });
  return res.data.map(normalizeExpense);
};

export const addExpense = async (expense) => {
  const res = await api.post('/expenses', expense);
  return normalizeExpense(res.data);
};

export const updateExpense = async (id, updates) => {
  const res = await api.put(`/expenses/${id}`, updates);
  return normalizeExpense(res.data);
};

export const deleteExpense = async (id) => {
  await api.delete(`/expenses/${id}`);
};

// ─── Categories ──────────────────────────────────────────────
export const getCategories = async () => {
  const res = await api.get('/expenses/categories');
  return res.data;
};

export const addCategory = async (category) => {
  const res = await api.post('/expenses/categories', category);
  return res.data;
};

export const deleteCategory = async (id) => {
  await api.delete(`/expenses/categories/${id}`);
};

// ─── Payroll ─────────────────────────────────────────────────
export const getPayroll = async () => {
  const res = await api.get('/payroll');
  return res.data;
};

export const getPayrollByProject = async (projectId) => {
  const res = await api.get('/payroll', { params: { projectId } });
  return res.data;
};

export const getPayrollByWorker = async (workerId) => {
  const res = await api.get('/payroll', { params: { workerId } });
  return res.data;
};

export const addPayrollEntry = async (entry) => {
  const res = await api.post('/payroll', entry);
  return res.data;
};

export const updatePayrollEntry = async (id, updates) => {
  const res = await api.put(`/payroll/${id}`, updates);
  return res.data;
};

export const deletePayrollEntry = async (id) => {
  await api.delete(`/payroll/${id}`);
};
