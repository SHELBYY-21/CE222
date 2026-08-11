import { Decimal } from '@/lib/decimal';
import type { Employee } from '@/domain/models';
import type { EmployeeRepository } from './interfaces';
import { getDataState, setDataState, uid, nowIso } from './zustand-bridge';
import type { Employee as LegacyEmployee } from '@/lib/types';

function toLegacy(emp: Employee): LegacyEmployee {
  return {
    id: emp.id,
    name: emp.name,
    role: emp.role,
    department: emp.department,
    phone: emp.phone,
    email: emp.email,
    salary: Decimal.toNumber(emp.salary),
    status: emp.status === 'inactive' ? 'on_leave' : emp.status === 'deleted' ? 'inactive' : 'active',
    avatarInitials: emp.avatarInitials,
    isOnline: emp.isOnline,
    notes: emp.notes,
    createdAt: emp.createdAt,
  };
}

function getEmployees(): Employee[] {
  const state = getDataState();
  return (state.domainEmployees ?? []).filter((e) => e.status !== 'deleted');
}

function sync(employees: Employee[]) {
  setDataState({ domainEmployees: employees, employees: employees.map(toLegacy) });
}

export const employeeRepository: EmployeeRepository = {
  findAll() {
    return getEmployees();
  },

  findActive() {
    return getEmployees().filter((e) => e.status === 'active');
  },

  findById(id) {
    return getEmployees().find((e) => e.id === id);
  },

  create(input) {
    const ts = nowIso();
    const emp: Employee = {
      ...input,
      id: uid(),
      createdAt: ts,
      updatedAt: ts,
      status: input.status ?? 'active',
      currency: input.currency ?? 'THB',
    };
    sync([...getEmployees(), emp]);
    return emp;
  },

  update(id, data) {
    const employees = getEmployees();
    const idx = employees.findIndex((e) => e.id === id);
    if (idx === -1) return undefined;
    employees[idx] = { ...employees[idx], ...data, updatedAt: nowIso() };
    sync(employees);
    return employees[idx];
  },

  softDelete(id) {
    this.update(id, { status: 'deleted' });
  },
};
