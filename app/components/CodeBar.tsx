import { getRepositoryPage } from "@/lib/requests/repositories"
import { getRefreshToken } from "@/lib/requests/utils"
import { RepositoryPage } from "@/lib/views"
import { notFound } from "next/navigation"
import { Suspense } from "react"

export default function CodeBar(props: { params: LayoutProps<"/[username]/[reponame]/code">["params"] }) {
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
    <div className="bg-bg-b">
      <div>
        <h2>Branches</h2>
        <Suspense fallback={<BranchesSkeleton />}>
          <Branches repository={repository} />
        </Suspense>
      </div>

      <div>
        <h2>Commits</h2>
        <ul>
          <li>branch</li>
          <li>branch</li>
          <li>branch</li>
          <li>branch</li>
          <li>branch</li>
        </ul>
      </div>
    </div>
  )
}

async function Branches(props: { repository: Promise<RepositoryPage> }) {
  const repository = await props.repository

  return (
    <ul>
      <li>{repository.reponame}</li>
      <li>{repository.reponame}</li>
      <li>{repository.reponame}</li>
      <li>{repository.reponame}</li>
      <li>{repository.reponame}</li>
      <li>{repository.reponame}</li>
    </ul>
  )
}

async function BranchesSkeleton() {
  return (
    <ul className="flex flex-col gap-1 *:bg-pink-900 *:h-lh">
      <li />
      <li />
      <li />
      <li />
    </ul>
  )
}
