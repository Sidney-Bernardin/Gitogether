import { inspect } from "node:util";
import { clientEnv, serverEnv } from "../envars";
import { client } from "./gen/client.gen";

client.setConfig({
  baseUrl: serverEnv
    ? serverEnv.GIT_SERVICE_URL_PRIVATE
    : clientEnv!.NEXT_PUBLIC_GIT_SERVICE_URL_PUBLIC,
})

export function handleServerError(result: { response?: Response, error?: unknown }) {
  if (result.response && result.response.status < 500)
    return

  if (result.error instanceof Error)
    throw Error("request failed", { cause: result.error }) // Rewrap the error to ensure there is a stack trace.
  // throw Error(`request failed: ${inspect(result.error)}`) // Rewrap the error to ensure there is a stack trace.

  throw new Error(`status=${result.response?.status} error=${JSON.stringify(result.error)}`)
}

export * from "./gen/sdk.gen"
export * from "./gen/types.gen"
