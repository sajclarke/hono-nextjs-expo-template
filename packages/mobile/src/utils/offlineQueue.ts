import AsyncStorage from "@react-native-async-storage/async-storage";
import type { CreateReportInput } from "@app/shared";
import { api } from "./api";

const QUEUE_KEY = "@pending_reports";

interface QueuedReport {
  id: string;
  input: CreateReportInput;
  imageUri?: string;
  queuedAt: number;
}

export async function enqueue(input: CreateReportInput, imageUri?: string): Promise<void> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  const queue: QueuedReport[] = raw ? (JSON.parse(raw) as QueuedReport[]) : [];
  queue.push({ id: String(Date.now()), input, imageUri, queuedAt: Date.now() });
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function getPendingCount(): Promise<number> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  return raw ? (JSON.parse(raw) as QueuedReport[]).length : 0;
}

/**
 * Flushes the queue — submits each pending report in order.
 * Stops at the first network failure and leaves remaining items in the queue.
 * Returns the number of successfully submitted reports.
 */
export async function flush(): Promise<number> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) return 0;
  const queue: QueuedReport[] = JSON.parse(raw) as QueuedReport[];
  if (queue.length === 0) return 0;

  const failed: QueuedReport[] = [];
  let submitted = 0;

  for (const item of queue) {
    try {
      await api.post("/reports", item.input);
      submitted++;
    } catch {
      // Stop flushing on first failure — likely still offline
      failed.push(item);
      break;
    }
  }
  // Remaining un-attempted items also stay in the queue
  const remaining = queue.slice(submitted + failed.length);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify([...failed, ...remaining]));
  return submitted;
}
