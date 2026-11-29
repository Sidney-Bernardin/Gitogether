import { Suspense } from "react";
import Link from "next/link";
import { getRepositoryPage } from "@/lib/requests/repositories";
import { notFound } from "next/navigation";
import { RepositoryPage } from "@/lib/views";
import { getRefreshToken } from "@/lib/requests/utils";

const buttons = [
  ["code", "/code"],
  ["contributors", "/contrubutors"],
  ["pull requests", "/pull-requests"],
  ["settings", "/settings"],
] as const

export default function RepositoryLayout(props: LayoutProps<"/[username]/[reponame]">) {
  const repository = (async () => {
    const params = await props.params
    const session = await getRefreshToken()

    const [repository, err] = await getRepositoryPage(session, params.username, params.reponame)
    if (err)
      if (err.type === "repository_not_found")
        notFound()
      else throw err

    return repository
  })()

  return (
    <div className="flex flex-1">
      <div {...props} className="bg-bg-a min-w-8">
        <Suspense fallback={<HeaderSkeleton />}>
          <Header repository={repository} />
        </Suspense>

        <hr />

        <ul className="flex flex-col">
          <Suspense fallback={<ButtonsSkeleton />}>
            <Buttons params={props.params} />
          </Suspense>
        </ul>
      </div>

      {props.children}
    </div>
  )
}

async function Header(props: { repository: Promise<RepositoryPage> }) {
  const repository = await props.repository

  return (
    <div>
      {repository.reponame}
      {repository.description}
    </div>
  )
}

function HeaderSkeleton() {
  return (
    <div className="flex flex-col gap-1 *:bg-pink-900 *:h-lh">
      <div />
      <div />
      <div />
    </div>
  )
}

async function Buttons(props: { params: LayoutProps<"/[username]/[reponame]">["params"] }) {
  const params = await props.params

  return (
    <ul>
      {buttons.map((btn, i) =>
        <li key={i}>
          <Link href={`/${params.reponame}/${btn[1]}`}><>{btn[0]}</></Link>
        </li>
      )}
    </ul>
  )
}

function ButtonsSkeleton() {
  return (
    <div className="flex flex-col gap-1 *:bg-pink-900 *:h-lh">
      <div />
      <div />
      <div />
    </div>
  )
}
