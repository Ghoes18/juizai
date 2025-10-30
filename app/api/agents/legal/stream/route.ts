import { NextRequest, NextResponse } from "next/server";
import { legalJobStore } from "@/lib/jobs/legalJobStore";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "";
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const job = legalJobStore.get(id);
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(":ok\n\n"));

      // send buffered events first
      for (const ev of job.events) {
        controller.enqueue(encoder.encode(`event: ${ev.type}\n`));
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(ev)}\n\n`));
      }

      const handler = (ev: unknown) => {
        const e = ev as { type: string } & Record<string, unknown>;
        controller.enqueue(encoder.encode(`event: ${e.type}\n`));
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(e)}\n\n`));
        if (e.type === "done" || e.type === "error") {
          controller.close();
          job.emitter.removeListener("event", handler as never);
        }
      };

      job.emitter.on("event", handler as never);
    },
    cancel() {
      // noop: client can reconnect
    }
  });

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Transfer-Encoding": "chunked",
    },
  });
}


