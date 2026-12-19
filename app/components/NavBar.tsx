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
      <div className="group flex items-center gap-4 justify-between pr-4">
        <div className="flex justify-between items-center gap-4">
          <Suspense fallback={<Skeleton className="rounded-none w-(--header-height) h-(--header-height)" />}>
            <NavBarClient.SidebarButton />
          </Suspense>

          <h1 className="hidden sm:block text-2xl font-bold">GiTogether</h1>
        </div>

        <div className="
          has-[>div>input:focus]:flex-1
          sm:has-[>div>input:focus]:flex-none
        ">
          <InputGroup>
            <InputGroupInput placeholder="search" className="w-0  sm:w-full" />
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className="
          group-has-[&>input:focus]:hidden
          sm:group-has-[&>input:focus]:flex
          flex-1 flex flex-row-reverse items-center gap-4
        ">
          <Suspense fallback={
            <Skeleton className="size-9 rounded-full" />
          }>
            <NavBarClient.ProfileDropdown />
          </Suspense>

          <NavigationMenu>
            <NavigationMenuList className="
              flex gap-2 capitalize
              [&>li>a]:h-9
            ">
              <NavigationMenuItem>
                <NavigationMenuLink render={<Link href="/">home</Link>} />
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink render={<Link href="/explore">explore</Link>} />
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

        </div>
      </div>
    </nav>
  )
}
