import { ref, computed, onBeforeUnmount } from "vue";
import type { Task } from "./types";

type TaskOptions = {
  isBlocked: () => boolean;
};

export function useTasks({ isBlocked }: TaskOptions) {
  const currentTask = ref<Task | null>(null);
  const taskTicker = ref(0);
  let taskTimeout: ReturnType<typeof setTimeout> | null = null;
  let taskInterval: ReturnType<typeof setInterval> | null = null;

  const startTask = (
    name: string,
    durationMs: number,
    description: string,
    onComplete: () => void,
  ) => {
    if (currentTask.value || isBlocked()) return false;
    const endsAt = Date.now() + durationMs;
    currentTask.value = { name, endsAt, durationMs, description };
    taskTicker.value = Date.now();
    taskInterval = setInterval(() => {
      taskTicker.value = Date.now();
    }, 500);
    taskTimeout = setTimeout(() => {
      currentTask.value = null;
      if (taskInterval) clearInterval(taskInterval);
      taskInterval = null;
      onComplete();
    }, durationMs);
    return true;
  };

  const cancelTask = () => {
    if (taskTimeout) clearTimeout(taskTimeout);
    if (taskInterval) clearInterval(taskInterval);
    taskTimeout = null;
    taskInterval = null;
    currentTask.value = null;
  };

  const taskRemainingMs = computed(() => {
    if (!currentTask.value) return 0;
    return Math.max(0, currentTask.value.endsAt - taskTicker.value);
  });

  onBeforeUnmount(() => {
    if (taskTimeout) clearTimeout(taskTimeout);
    if (taskInterval) clearInterval(taskInterval);
  });

  return {
    currentTask,
    taskRemainingMs,
    startTask,
    cancelTask,
  };
}
