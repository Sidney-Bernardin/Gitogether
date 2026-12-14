"use client"

import { use, useCallback, useState } from "react"
import { RepositoryPage } from "@/lib/views"
import { repositoryCommitsUsernameReponameCommitsGet } from "@/lib/git"

export default function CodeBarCommits(props: { repository: Promise<RepositoryPage> }) {
  const repository = use(props.repository)

  const [commits, setCommits] = useState(repository.commits)

  const more = useCallback(async () => {
    const { data, error, request } = await repositoryCommitsUsernameReponameCommitsGet({
      path: { username: repository.owner.username, reponame: repository.reponame }
    })

    if (error || !request)
      throw error

    setCommits((x) => [...x, ...data!])
  }, [repository])

  return (
    <ul>
      <button onClick={more}>more</button>
      {commits.map((c) =>
        <li key={c.id}>{c.msg}</li>
      )}
    </ul>
  )
}
