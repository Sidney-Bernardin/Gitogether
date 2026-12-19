"use client"

import { useAuth } from "@/context/AuthContext"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ComponentProps, useCallback, useTransition } from "react"
import * as auth from "@/lib/requests/auth"
import { Button } from "./ui/button"
import { ClipboardPenIcon, LogOutIcon, MenuIcon, SettingsIcon, UserIcon } from "lucide-react"
import { useSidebar } from "./ui/sidebar"
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet"

export function SidebarButton() {
  const { toggleSidebar } = useSidebar()

  return (
    <Button
      variant="outline"
      className="w-(--header-height) h-(--header-height) rounded-none border-0 border-r"
      onClick={toggleSidebar}
    >
      <MenuIcon />
    </Button>
  )
}

export function LinksSkeletons() {
  return <ul className="flex gap-5 list-none">
    {Array.from({ length: 3 }, (_, i) =>
      <li key={i} className="bg-pink-900 h-lh w-25 ml-5"></li>)}
  </ul>
}

export function ProfileDropdown(props: ComponentProps<"ul">) {
  const { loggedIn, accessToken, storeAccessToken } = useAuth()
  const router = useRouter()

  const [signoutPending, startSignout] = useTransition()
  const signout = (): void => {
    startSignout(async () => {
      await auth.signout()
      storeAccessToken(undefined)
      router.push("/")
    })
  }

  if (!loggedIn)
    return (
      <LoginButton />
    )

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button>
            <UserIcon />
          </Button>
        }
      />
      <SheetContent side="right">
        <SheetHeader>
          {
            loggedIn
              ? <SheetTitle>{accessToken?.payload.username}</SheetTitle>
              : <SheetTitle>GiTogether</SheetTitle>
          }
        </SheetHeader>
        <ul>
          <li><Link href={`/${accessToken?.payload.username}`}>Your Profile</Link></li>
        </ul>
        <SheetFooter>
          {
            loggedIn && <Button variant="destructive" onClick={signout} disabled={signoutPending}>
              <LogOutIcon />
              Signout
            </Button>
          }
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export function LoginButton() {
  const { loggedIn } = useAuth()
  const pathname = usePathname()

  const fromURL = useCallback((href: string) => {
    const hrefURL = new URL(href, "http://placeholder.com")
    hrefURL.searchParams.set("from", pathname)
    return hrefURL.pathname + hrefURL.search + hrefURL.hash
  }, [pathname])

  if (loggedIn) return <></>

  return (
    <Link href={fromURL("/signup")}>
      <Button className="text-lg font-bold capitalize">
        <ClipboardPenIcon />
        login
      </Button>
    </Link>
  )
}
