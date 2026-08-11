import type { Task } from '@/domain/models';
import type { TaskRepository } from './interfaces';
import { getDataState, setDataState, uid, nowIso } from './zustand-bridge';
import type { Task as LegacyTask } from '@/lib/types';

function toLegacy(task: Task): LegacyTask {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.taskStatus === 'cancelled' ? 'done' : task.taskStatus,
    dueDate: task.dueDate,
    assignee: task.assignee,
    createdAt: task.createdAt,
  };
}

function getTasks(): Task[] {
  const state = getDataState();
  return (state.domainTasks ?? []).filter((t) => t.status !== 'deleted');
}

function sync(tasks: Task[]) {
  setDataState({ domainTasks: tasks, tasks: tasks.map(toLegacy) });
}

export const taskRepository: TaskRepository = {
  findAll() {
    return getTasks();
  },

  findActive() {
    return getTasks().filter((t) => t.taskStatus !== 'cancelled' && t.taskStatus !== 'done');
  },

  findPending() {
    return getTasks().filter((t) => t.taskStatus === 'todo' || t.taskStatus === 'in_progress');
  },

  findById(id) {
    return getTasks().find((t) => t.id === id);
  },

  create(input) {
    const ts = nowIso();
    const task: Task = {
      ...input,
      id: uid(),
      createdAt: ts,
      updatedAt: ts,
      status: input.status ?? 'active',
      taskStatus: input.taskStatus ?? 'todo',
    };
    sync([...getTasks(), task]);
    return task;
  },

  update(id, data) {
    const tasks = getTasks();
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return undefined;
    tasks[idx] = { ...tasks[idx], ...data, updatedAt: nowIso() };
    sync(tasks);
    return tasks[idx];
  },

  softDelete(id) {
    this.update(id, { status: 'deleted', taskStatus: 'cancelled' });
  },
};
