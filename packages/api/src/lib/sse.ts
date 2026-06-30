import type { SSEStreamingApi } from "hono/streaming";

const clients = new Set<SSEStreamingApi>();

export function addClient(stream: SSEStreamingApi): void {
  clients.add(stream);
}

export function removeClient(stream: SSEStreamingApi): void {
  clients.delete(stream);
}

export async function broadcast(event: string, data: unknown): Promise<void> {
  const payload = JSON.stringify(data);
  const dead: SSEStreamingApi[] = [];

  for (const client of clients) {
    try {
      await client.writeSSE({ data: payload, event });
    } catch {
      dead.push(client);
    }
  }

  for (const client of dead) {
    clients.delete(client);
  }
}
