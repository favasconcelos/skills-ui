/**
 * Minimal EventSource double for the job stream: records instances and lets tests
 * emit named events with JSON payloads.
 */
export class FakeEventSource {
  static readonly instances: FakeEventSource[] = [];

  readonly url: string;
  closed = false;
  onerror: ((event: Event) => void) | null = null;

  private readonly listeners = new Map<string, Set<(event: MessageEvent<string>) => void>>();

  constructor(url: string | URL) {
    this.url = String(url);
    FakeEventSource.instances.push(this);
  }

  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void {
    const callbacks = this.listeners.get(type) ?? new Set();
    if (typeof listener === 'function') {
      callbacks.add(listener as (event: MessageEvent<string>) => void);
    }
    this.listeners.set(type, callbacks);
  }

  removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void {
    if (typeof listener === 'function') {
      this.listeners.get(type)?.delete(listener as (event: MessageEvent<string>) => void);
    }
  }

  close(): void {
    this.closed = true;
  }

  emit(type: string, payload: unknown): void {
    this.emitRaw(type, JSON.stringify(payload));
  }

  emitRaw(type: string, data: string): void {
    const event = new MessageEvent(type, { data });
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }

  static reset(): void {
    FakeEventSource.instances.length = 0;
  }

  static last(): FakeEventSource {
    const source = FakeEventSource.instances.at(-1);
    if (!source) throw new Error('No EventSource was created.');
    return source;
  }
}
