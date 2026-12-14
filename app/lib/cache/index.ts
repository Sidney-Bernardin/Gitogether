import { createClient } from "redis"
import { serverEnv } from "../envars"
import { Session as Session } from "../views"

const redis = createClient({ url: serverEnv!.REDIS_MAIN_URL })
redis.on("error", (err) => {
  console.error("Redis connection failed:", err)
})
await redis.connect()

const refreshTokenKey = (sessionID: string) => `refresh_token:${sessionID}`

const queries = {
  async setRefreshToken(refreshToken: Session): Promise<void> {
    const key = refreshTokenKey(refreshToken.id)
    await redis.multi()
      .hSet(key, refreshToken)
      .expire(key, serverEnv!.REFRESH_TOKEN_EXPIRATION_SECONDS)
      .exec()
  },

  async getRefreshToken(refreshTokenID: string): Promise<Session> {
    return await redis.hGetAll(refreshTokenKey(refreshTokenID)) as unknown as Session
  },
}

export default queries
