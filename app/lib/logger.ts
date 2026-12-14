import pino from "pino"
import { trace } from "@opentelemetry/api"

const tp = pino.transport({
  target: "pino-opentelemetry-transport",
  options: {
    resourceAttributes: { 'service.name': 'nextjs-app' },
  }
})

tp.on("error", (err) => {
  console.error("PINO OTEL ERROR:", err)
})

export const logger = pino({
  mixin() {
    const span = trace.getActiveSpan()?.spanContext()
    if (!span) return {}
    console.log(span.traceId, span.spanId, span.traceFlags)

    return {
      trace_id: span.traceId,
      span_id: span.spanId,
      trace_flags: span.traceFlags,
    }
  },
}, tp)
