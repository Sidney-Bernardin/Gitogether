import CodeBar from "@/components/CodeBar"
import { getRepositoryPage } from "@/lib/requests/repositories"
import { getRefreshToken } from "@/lib/requests/utils"
import { Suspense } from "react"

export default function CodeLayout(props: LayoutProps<"/[username]/[reponame]/code">) {
  const repository = (async () => {
    const params = await props.params
    const session = await getRefreshToken()

    return getRepositoryPage(session, params.username, params.reponame, "")
  })()

  return (
    <div className="flex">
      <Suspense fallback={<span>branches...</span>}>
        <CodeBar repository={repository} />
      </Suspense>
      {props.children}
    </div>
  )
}
