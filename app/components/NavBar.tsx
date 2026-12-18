import { Suspense } from "react";
import * as NavBarClient from "./NavBarClients";
import Link from "next/link";
import { SearchIcon } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "./ui/input-group";
import { Skeleton } from "./ui/skeleton";
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from "./ui/navigation-menu";

export default function NavBar() {
  return (
    <nav className="sticky top-0 border-b">
      <div className="
        flex items-center gap-4
      ">
        <div className="sm:flex-1 flex justify-between items-center gap-4">
          <Suspense fallback={<Skeleton className="rounded-none w-(--header-height) h-(--header-height)" />}>
            <NavBarClient.SidebarButton />
          </Suspense>

          <h1 className="hidden sm:block text-2xl font-bold">GiTogether</h1>
        </div>

        <div className="flex-1">
          <InputGroup>
            <InputGroupInput placeholder="search" className="w-full" />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className="sm:flex-1 flex flex-row-reverse items-center gap-4">
          <Suspense fallback={
            <Skeleton className="size-9 rounded-full" />
          }>
            <NavBarClient.RightBar />
          </Suspense>

          <Suspense fallback={<Skeleton className="h-9 w-20" />}>
            <NavBarClient.LoginButton />
          </Suspense>

          <NavigationMenu>
            <NavigationMenuList className="
            hidden sm:flex gap-2 capitalize
            [&>li>a]:h-9
          ">
              <NavigationMenuItem>
                <NavigationMenuLink render={
                  <Link href="/">home</Link>
                } />
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

        </div>
      </div>
    </nav>
  )
}
