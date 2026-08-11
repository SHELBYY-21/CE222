import { taskRepository } from '@/repositories/task.repository';
import type { Task, TaskPriority, TaskStatus } from '@/domain/models';
import type { Task as LegacyTask } from '@/lib/types';

export const taskService = {
  list() {
    return taskRepository.findAll();
  },

  getPending() {
    return taskRepository.findPending();
  },

  getById(id: string) {
    return taskRepository.findById(id);
  },

  create(input: Omit<LegacyTask, 'id' | 'createdAt'>) {
    return taskRepository.create({
      title: input.title,
      description: input.description,
      priority: input.priority,
      taskStatus: input.status,
      dueDate: input.dueDate,
      assignee: input.assignee,
      status: 'active',
    });
  },

  update(id: string, data: Partial<LegacyTask>) {
    const patch: Partial<Task> = {};
    if (data.title !== undefined) patch.title = data.title;
    if (data.description !== undefined) patch.description = data.description;
    if (data.priority !== undefined) patch.priority = data.priority;
    if (data.status !== undefined) patch.taskStatus = data.status;
    if (data.dueDate !== undefined) patch.dueDate = data.dueDate;
    if (data.assignee !== undefined) patch.assignee = data.assignee;
    return taskRepository.update(id, patch);
  },

  delete(id: string) {
    taskRepository.softDelete(id);
  },

  search(query: string, status?: TaskStatus, priority?: TaskPriority) {
    const q = query.toLowerCase();
    return this.list().filter((t) => {
      if (status && t.taskStatus !== status) return false;
      if (priority && t.priority !== priority) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    });
  },
};
