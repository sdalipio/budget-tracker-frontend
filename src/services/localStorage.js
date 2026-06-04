// src/services/localStorage.js

const KEYS = {
    USER: 'bt_user',
    PROJECTS: 'bt_projects',
    WORKERS: 'bt_workers',
    EXPENSES: 'bt_expenses',
    PAYROLL: 'bt_payroll',
    CATEGORIES: 'bt_categories',
  };
  
  // ─── Helpers ────────────────────────────────────────────────
  const get = (key) => {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch {
      return null;
    }
  };
  
  const set = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  };
  
  const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  
  // ─── Auth ────────────────────────────────────────────────────
  export const getUser = () => get(KEYS.USER);
  
  export const saveUser = (user) => set(KEYS.USER, user);
  
  export const initUser = () => {
    if (!get(KEYS.USER)) {
      set(KEYS.USER, {
        email: 'admin@budget.com',
        password: 'password123',
        name: 'Manager',
        businessName: 'Alipio Construction',
      });
    }
  };
  
  // ─── Projects ────────────────────────────────────────────────
  export const getProjects = () => get(KEYS.PROJECTS) || [];
  
  export const saveProjects = (projects) => set(KEYS.PROJECTS, projects);
  
  export const addProject = (project) => {
    const projects = getProjects();
    const newProject = { ...project, id: generateId(), createdAt: new Date().toISOString() };
    set(KEYS.PROJECTS, [...projects, newProject]);
    return newProject;
  };
  
  export const updateProject = (id, updates) => {
    const projects = getProjects().map(p => p.id === id ? { ...p, ...updates } : p);
    set(KEYS.PROJECTS, projects);
  };
  
  export const deleteProject = (id) => {
    set(KEYS.PROJECTS, getProjects().filter(p => p.id !== id));
  };
  
  export const getProjectById = (id) => getProjects().find(p => p.id === id) || null;
  
  // ─── Workers ─────────────────────────────────────────────────
  export const getWorkers = () => get(KEYS.WORKERS) || [];
  
  export const saveWorkers = (workers) => set(KEYS.WORKERS, workers);
  
  export const addWorker = (worker) => {
    const workers = getWorkers();
    const newWorker = { ...worker, id: generateId(), createdAt: new Date().toISOString() };
    set(KEYS.WORKERS, [...workers, newWorker]);
    return newWorker;
  };
  
  export const updateWorker = (id, updates) => {
    const workers = getWorkers().map(w => w.id === id ? { ...w, ...updates } : w);
    set(KEYS.WORKERS, workers);
  };
  
  export const deleteWorker = (id) => {
    set(KEYS.WORKERS, getWorkers().filter(w => w.id !== id));
  };
  
  export const getWorkerById = (id) => getWorkers().find(w => w.id === id) || null;
  
  // ─── Expenses ────────────────────────────────────────────────
  export const getExpenses = () => get(KEYS.EXPENSES) || [];
  
  export const addExpense = (expense) => {
    const expenses = getExpenses();
    const newExpense = { ...expense, id: generateId(), createdAt: new Date().toISOString() };
    set(KEYS.EXPENSES, [...expenses, newExpense]);
    return newExpense;
  };
  
  export const updateExpense = (id, updates) => {
    const expenses = getExpenses().map(e => e.id === id ? { ...e, ...updates } : e);
    set(KEYS.EXPENSES, expenses);
  };
  
  export const deleteExpense = (id) => {
    set(KEYS.EXPENSES, getExpenses().filter(e => e.id !== id));
  };
  
  export const getExpensesByProject = (projectId) =>
    getExpenses().filter(e => e.projectId === projectId);
  
  // ─── Payroll ─────────────────────────────────────────────────
  export const getPayroll = () => get(KEYS.PAYROLL) || [];
  
  export const addPayrollEntry = (entry) => {
    const payroll = getPayroll();
    const newEntry = { ...entry, id: generateId(), createdAt: new Date().toISOString() };
    set(KEYS.PAYROLL, [...payroll, newEntry]);
    return newEntry;
  };
  
  export const updatePayrollEntry = (id, updates) => {
    const payroll = getPayroll().map(e => e.id === id ? { ...e, ...updates } : e);
    set(KEYS.PAYROLL, payroll);
  };
  
  export const deletePayrollEntry = (id) => {
    set(KEYS.PAYROLL, getPayroll().filter(e => e.id !== id));
  };
  
  export const getPayrollByWorker = (workerId) =>
    getPayroll().filter(e => e.workerId === workerId);
  
  export const getPayrollByProject = (projectId) =>
    getPayroll().filter(e => e.projectId === projectId);
  
  // ─── Categories ──────────────────────────────────────────────
  export const getCategories = () => get(KEYS.CATEGORIES) || [];
  
  export const saveCategories = (categories) => set(KEYS.CATEGORIES, categories);
  
  export const addCategory = (category) => {
    const categories = getCategories();
    const newCategory = { ...category, id: generateId(), isCustom: true };
    set(KEYS.CATEGORIES, [...categories, newCategory]);
    return newCategory;
  };
  
  export const deleteCategory = (id) => {
    set(KEYS.CATEGORIES, getCategories().filter(c => c.id !== id));
  };
  
  export const initCategories = () => {
    if (!get(KEYS.CATEGORIES)) {
      set(KEYS.CATEGORIES, [
        { id: 'cat-1', name: 'Materials', color: '#4F8EF7', isCustom: false },
        { id: 'cat-2', name: 'Labor', color: '#22C989', isCustom: false },
        { id: 'cat-3', name: 'Equipment', color: '#F59E0B', isCustom: false },
        { id: 'cat-4', name: 'Miscellaneous', color: '#7C5CFC', isCustom: false },
      ]);
    }
  };
  
  // ─── Stats Helpers ───────────────────────────────────────────
  export const getTotalSpentByProject = (projectId) => {
    const expenses = getExpensesByProject(projectId);
    const payroll = getPayrollByProject(projectId);
    const expenseTotal = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const payrollTotal = payroll.reduce((sum, p) => {
      const worker = getWorkerById(p.workerId);
      return sum + (worker ? worker.dailyRate * p.daysWorked : 0);
    }, 0);
    return expenseTotal + payrollTotal;
  };
  
  export const getOverallStats = () => {
    const projects = getProjects();
    const workers = getWorkers();
    const expenses = getExpenses();
    const payroll = getPayroll();
  
    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const totalPayroll = payroll.reduce((sum, p) => {
      const worker = getWorkerById(p.workerId);
      return sum + (worker ? worker.dailyRate * p.daysWorked : 0);
    }, 0);
  
    return {
      totalProjects: projects.length,
      activeProjects: projects.filter(p => p.status === 'active').length,
      totalWorkers: workers.length,
      totalSpent: totalExpenses + totalPayroll,
    };
  };