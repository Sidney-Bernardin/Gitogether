import { z } from "zod"

export const isServer = typeof window === "undefined"

const serverSchema = z.object({
  JWT_SECRET: z.string(),

  GIT_SERVICE_URL_PRIVATE: z.url(),

  POSTGRES_URL: z.url(),
  REDIS_MAIN_URL: z.url(),
  REDIS_NEXTJS_URL: z.url(),

  REFRESH_TOKEN_EXPIRATION_SECONDS: z.coerce.number(),
  ACCESS_TOKEN_EXPIRATION_SECONDS: z.coerce.number(),
})

const clientSchema = z.object({
  NEXT_PUBLIC_GIT_SERVICE_URL_PUBLIC: z.url(),
})

export const serverEnv = isServer
  ? serverSchema.parse(process.env)
  : undefined

export const clientEnv = isServer
  ? undefined
  : clientSchema.parse({
    NEXT_PUBLIC_GIT_SERVICE_URL_PUBLIC: process.env.NEXT_PUBLIC_GIT_SERVICE_URL_PUBLIC
  })
