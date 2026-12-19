"use client"

import { createContext, ReactNode, use, useCallback, useEffect, useState } from "react"
import * as JWT from "jsonwebtoken"
import { refresh } from "@/lib/requests/auth"
import { Session } from "@/lib/views"

interface AuthContextType {
  loggedIn: boolean
  accessToken: undefined | {
    str: string,
    payload: Session & JWT.JwtPayload,
  },
  storeAccessToken: (accessToken: string | undefined) => void
  authRequest: <T>(doReq: (accessToken: string | undefined) => T) => Promise<T>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider(props: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<undefined | {
    str: string,
    payload: Session & JWT.JwtPayload,
  }>(undefined)

  const loggedIn = accessToken !== undefined

  const storeAccessToken = useCallback((newAccessToken: string | undefined) => {
    setAccessToken(!newAccessToken ? undefined : {
      str: newAccessToken,
      payload: JWT.decode(newAccessToken, { json: true })! as Session,
    })
  }, [])

  const authRequest = useCallback(async <T,>(doReq: (accessToken: string | undefined) => T) => {
    if (accessToken && accessToken.payload.exp && accessToken.payload.exp * 1000 > Date.now())
      return doReq(accessToken.str)

    const newAccessToken = await refresh()
    storeAccessToken(newAccessToken)
    return doReq(newAccessToken)
  }, [accessToken, storeAccessToken])

  useEffect(() => {
    refresh().then((newAccessToken) => storeAccessToken(newAccessToken))
    return () => { }
  }, [storeAccessToken])

  return (
    <AuthContext value={{ authRequest, loggedIn, storeAccessToken, accessToken }}>
      {props.children}
    </AuthContext>
  )
}

export function useAuth() {
  const ctx = use(AuthContext)
  if (!ctx)
    throw new Error("No Auth provider")
  return ctx
}
