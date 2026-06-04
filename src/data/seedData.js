// src/data/seedData.js
import { saveProjects, saveWorkers, getProjects, getWorkers } from '../services/localStorage';

const KEYS = {
  EXPENSES: 'bt_expenses',
  PAYROLL: 'bt_payroll',
};

const setRaw = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export const seedData = () => {
  // Only seed if no projects exist
  if (getProjects().length > 0) return;

  const projects = [
    {
      id: 'proj-1',
      name: 'San Nicolas Residential',
      location: 'San Nicolas, Cebu',
      startDate: '2026-01-15',
      endDate: '2026-06-30',
      status: 'active',
      description: 'Two-storey residential house construction',
      createdAt: '2026-01-15T00:00:00.000Z',
    },
    {
      id: 'proj-2',
      name: 'Mandaue Commercial Renovation',
      location: 'Mandaue City, Cebu',
      startDate: '2026-02-01',
      endDate: '2026-04-30',
      status: 'completed',
      description: 'Commercial space renovation and fit-out',
      createdAt: '2026-02-01T00:00:00.000Z',
    },
    {
      id: 'proj-3',
      name: 'Talisay Warehouse Build',
      location: 'Talisay City, Cebu',
      startDate: '2026-03-10',
      endDate: '2026-09-10',
      status: 'active',
      description: 'New warehouse construction for logistics company',
      createdAt: '2026-03-10T00:00:00.000Z',
    },
  ];

  const workers = [
    { id: 'wrk-1', name: 'Roberto Santos', dailyRate: 650, role: 'Mason', projectIds: ['proj-1', 'proj-3'], createdAt: '2026-01-15T00:00:00.000Z' },
    { id: 'wrk-2', name: 'Eduardo Reyes', dailyRate: 600, role: 'Carpenter', projectIds: ['proj-1'], createdAt: '2026-01-15T00:00:00.000Z' },
    { id: 'wrk-3', name: 'Jose Dela Cruz', dailyRate: 550, role: 'Laborer', projectIds: ['proj-1', 'proj-2'], createdAt: '2026-01-20T00:00:00.000Z' },
    { id: 'wrk-4', name: 'Manuel Garcia', dailyRate: 700, role: 'Electrician', projectIds: ['proj-2'], createdAt: '2026-02-01T00:00:00.000Z' },
    { id: 'wrk-5', name: 'Antonio Flores', dailyRate: 650, role: 'Plumber', projectIds: ['proj-3'], createdAt: '2026-03-10T00:00:00.000Z' },
  ];

  const expenses = [
    { id: 'exp-1', projectId: 'proj-1', category: 'Materials', amount: 45000, date: '2026-01-20', note: 'Cement and sand delivery', createdAt: '2026-01-20T00:00:00.000Z' },
    { id: 'exp-2', projectId: 'proj-1', category: 'Materials', amount: 32000, date: '2026-02-05', note: 'Steel bars and rebar', createdAt: '2026-02-05T00:00:00.000Z' },
    { id: 'exp-3', projectId: 'proj-1', category: 'Equipment', amount: 8500, date: '2026-02-10', note: 'Scaffolding rental', createdAt: '2026-02-10T00:00:00.000Z' },
    { id: 'exp-4', projectId: 'proj-1', category: 'Miscellaneous', amount: 3200, date: '2026-02-15', note: 'Safety equipment and PPE', createdAt: '2026-02-15T00:00:00.000Z' },
    { id: 'exp-5', projectId: 'proj-2', category: 'Materials', amount: 28000, date: '2026-02-10', note: 'Tiles and flooring materials', createdAt: '2026-02-10T00:00:00.000Z' },
    { id: 'exp-6', projectId: 'proj-2', category: 'Equipment', amount: 5500, date: '2026-02-20', note: 'Power tools rental', createdAt: '2026-02-20T00:00:00.000Z' },
    { id: 'exp-7', projectId: 'proj-3', category: 'Materials', amount: 85000, date: '2026-03-15', note: 'Steel structure materials', createdAt: '2026-03-15T00:00:00.000Z' },
    { id: 'exp-8', projectId: 'proj-3', category: 'Equipment', amount: 15000, date: '2026-03-20', note: 'Heavy equipment rental', createdAt: '2026-03-20T00:00:00.000Z' },
    { id: 'exp-9', projectId: 'proj-3', category: 'Miscellaneous', amount: 4500, date: '2026-04-01', note: 'Site preparation and clearing', createdAt: '2026-04-01T00:00:00.000Z' },
    { id: 'exp-10', projectId: 'proj-1', category: 'Materials', amount: 18000, date: '2026-03-01', note: 'Roofing materials', createdAt: '2026-03-01T00:00:00.000Z' },
  ];

  const payroll = [
    { id: 'pay-1', workerId: 'wrk-1', projectId: 'proj-1', daysWorked: 22, date: '2026-02-28', note: 'February payroll', createdAt: '2026-02-28T00:00:00.000Z' },
    { id: 'pay-2', workerId: 'wrk-2', projectId: 'proj-1', daysWorked: 20, date: '2026-02-28', note: 'February payroll', createdAt: '2026-02-28T00:00:00.000Z' },
    { id: 'pay-3', workerId: 'wrk-3', projectId: 'proj-1', daysWorked: 18, date: '2026-02-28', note: 'February payroll', createdAt: '2026-02-28T00:00:00.000Z' },
    { id: 'pay-4', workerId: 'wrk-4', projectId: 'proj-2', daysWorked: 15, date: '2026-03-15', note: 'March mid-month payroll', createdAt: '2026-03-15T00:00:00.000Z' },
    { id: 'pay-5', workerId: 'wrk-3', projectId: 'proj-2', daysWorked: 12, date: '2026-03-15', note: 'March mid-month payroll', createdAt: '2026-03-15T00:00:00.000Z' },
    { id: 'pay-6', workerId: 'wrk-1', projectId: 'proj-3', daysWorked: 20, date: '2026-04-30', note: 'April payroll', createdAt: '2026-04-30T00:00:00.000Z' },
    { id: 'pay-7', workerId: 'wrk-5', projectId: 'proj-3', daysWorked: 18, date: '2026-04-30', note: 'April payroll', createdAt: '2026-04-30T00:00:00.000Z' },
    { id: 'pay-8', workerId: 'wrk-1', projectId: 'proj-1', daysWorked: 24, date: '2026-03-31', note: 'March payroll', createdAt: '2026-03-31T00:00:00.000Z' },
    { id: 'pay-9', workerId: 'wrk-2', projectId: 'proj-1', daysWorked: 22, date: '2026-03-31', note: 'March payroll', createdAt: '2026-03-31T00:00:00.000Z' },
  ];

  saveProjects(projects);
  saveWorkers(workers);
  setRaw(KEYS.EXPENSES, expenses);
  setRaw(KEYS.PAYROLL, payroll);
};