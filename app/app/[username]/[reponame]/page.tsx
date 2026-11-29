import CodeBar from "@/components/CodeBar";
import Files, { FilesSkeleton } from "@/components/Files";
import { getRepositoryPage } from "@/lib/requests/repositories";
import { getRefreshToken } from "@/lib/requests/utils";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export default function RepositoryPage(props: PageProps<"/[username]/[reponame]/code/[commit_id]/[[...path]]">) {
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
    <div className="flex-1 flex">
      <CodeBar params={props.params} />

      <div>
        <Suspense fallback={<FilesSkeleton />}>
          <Files params={props.params} repository={repository} />
        </Suspense>
      </div>
    </div>
  )
}
