import { EventEmitter } from "events";

export type LegalJobEvent =
  | { type: "trace"; payload: unknown }
  | { type: "piece"; content: string }
  | { type: "done"; output: string }
  | { type: "error"; message: string };

export type LegalJob = {
  id: string;
  status: "pending" | "running" | "completed" | "error";
  createdAt: number;
  updatedAt: number;
  outputBuffer: string;
  events: LegalJobEvent[];
  errorMessage?: string;
  emitter: EventEmitter;
};

class InMemoryLegalJobStore {
  private jobs = new Map<string, LegalJob>();

  create(): LegalJob {
    const id = `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const job: LegalJob = {
      id,
      status: "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      outputBuffer: "",
      events: [],
      emitter: new EventEmitter(),
    };
    this.jobs.set(id, job);
    return job;
  }

  get(id: string): LegalJob | undefined {
    return this.jobs.get(id);
  }

  start(id: string) {
    const job = this.jobs.get(id);
    if (!job) return;
    job.status = "running";
    job.updatedAt = Date.now();
    this.pushEvent(id, { type: "trace", payload: { type: "workflow_start", timestamp: new Date().toISOString() } });
  }

  appendText(id: string, text: string) {
    const job = this.jobs.get(id);
    if (!job) return;
    job.outputBuffer += text;
    job.updatedAt = Date.now();
    const ev: LegalJobEvent = { type: "piece", content: text };
    job.events.push(ev);
    job.emitter.emit("event", ev);
  }

  pushEvent(id: string, event: LegalJobEvent) {
    const job = this.jobs.get(id);
    if (!job) return;
    job.events.push(event);
    job.updatedAt = Date.now();
    job.emitter.emit("event", event);
  }

  complete(id: string, output: string) {
    const job = this.jobs.get(id);
    if (!job) return;
    job.status = "completed";
    job.outputBuffer = output || job.outputBuffer;
    job.updatedAt = Date.now();
    const ev: LegalJobEvent = { type: "done", output: job.outputBuffer };
    job.events.push(ev);
    job.emitter.emit("event", ev);
  }

  fail(id: string, message: string) {
    const job = this.jobs.get(id);
    if (!job) return;
    job.status = "error";
    job.errorMessage = message;
    job.updatedAt = Date.now();
    const ev: LegalJobEvent = { type: "error", message };
    job.events.push(ev);
    job.emitter.emit("event", ev);
  }
}

export const legalJobStore = new InMemoryLegalJobStore();


