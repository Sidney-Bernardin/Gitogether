import { type Instrumentation } from "next";
import { registerOTel } from "@vercel/otel"
import { logger } from "./lib/logger";

export async function register() {
  registerOTel({
    // serviceName: "next-app",
  })
}

export const onRequestError: Instrumentation.onRequestError = async (err, req, ctx) => {
  if (process.env.NEXT_RUNTIME === "nodejs") {

    // NextJS already handles most request data with it's own traces.
    logger.error({ err }, "Unexpected error")
  }
}
