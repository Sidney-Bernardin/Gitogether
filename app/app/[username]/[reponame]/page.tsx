import CodeBar from "@/components/CodeBar";
import Files, { FilesSkeleton } from "@/components/Files";
import { getRepositoryPage } from "@/lib/requests/repositories";
import { getRefreshToken } from "@/lib/requests/utils";
import { Suspense } from "react";

export default function RepositoryPage(props: PageProps<"/[username]/[reponame]/code/[commit_id]/[[...path]]">) {

  const repository = (async () => {
    const params = await props.params
    const session = await getRefreshToken()

    return getRepositoryPage(session, params.username, params.reponame, "")
  })()

  return (
    <div className="flex-1 flex">
      <CodeBar repository={repository} />

      <div>
        <Suspense fallback={<FilesSkeleton />}>
          <Files params={props.params} repository={repository} />
        </Suspense>
      </div>
    </div>
  )
}
