import type { AnyEvent } from "../types/events";

type EventHandler = (event: AnyEvent) => void;

const SPEED_DIVISOR = 5;

export class MockEmitter {
  private fixture: AnyEvent[];

  private handlers = new Set<EventHandler>();

  private timeouts: number[] = [];

  constructor(fixture: AnyEvent[]) {
    this.fixture = fixture;
  }

  on(eventName: "event", handler: EventHandler): () => void {
    if (eventName !== "event") {
      return () => {};
    }

    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }

  start() {
    this.stop();
    if (this.fixture.length === 0) {
      return;
    }

    const firstTimestamp = this.fixture[0].timestamp;

    this.fixture.forEach((event) => {
      const delay = Math.max(0, Math.floor((event.timestamp - firstTimestamp) / SPEED_DIVISOR));
      const timeoutId = window.setTimeout(() => {
        this.handlers.forEach((handler) => handler(event));
      }, delay);
      this.timeouts.push(timeoutId);
    });
  }

  stop() {
    this.timeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
    this.timeouts = [];
  }
}

export function createEmitter(fixture: AnyEvent[]): MockEmitter {
  return new MockEmitter(fixture);
}
