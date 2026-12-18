import { type Instrumentation } from "next";
import { registerOTel } from "@vercel/otel"

export async function register() {
  registerOTel({
    serviceName: "next-app",
  })
}

export const onRequestError: Instrumentation.onRequestError = async (err, req, ctx) => {
  console.log(`request error ${req} ${err}`)
}
