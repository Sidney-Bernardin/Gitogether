import { createClient } from "redis"
import { envars } from "../envars"
import { Session as Session } from "../views"

export const cache = await createClient({ url: envars.REDIS_MAIN_URL }).connect()
await cache.ping()


const refreshTokenKey = (sessionID: string) => `refresh_token:${sessionID}`

const queries = {
  async setRefreshToken(refreshToken: Session): Promise<void> {
    const key = refreshTokenKey(refreshToken.id)
    await cache.multi()
      .hSet(key, refreshToken)
      .expire(key, envars.REFRESH_TOKEN_EXPIRATION_SECONDS)
      .exec()
  },

  async getRefreshToken(refreshTokenID: string): Promise<Session> {
    return await cache.hGetAll(refreshTokenKey(refreshTokenID)) as unknown as Session
  },
}

export default queries
