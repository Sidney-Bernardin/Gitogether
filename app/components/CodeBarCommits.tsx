"use client"

import { use, useCallback, useState } from "react"
import { RepositoryPage } from "@/lib/views"
import { repositoryCommitsUsernameReponameCommitsGet } from "@/lib/git"

export default function CodeBarCommits(props: { repository: Promise<RepositoryPage> }) {
  const repository = use(props.repository)

  const [commits, setCommits] = useState(repository.commits)
  const [lastCommit, setLastCommit] = useState(repository.commits[repository.commits.length - 1].id)

  const more = useCallback(async () => {
    const { data, error, request } = await repositoryCommitsUsernameReponameCommitsGet({
      path: { username: repository.owner.username, reponame: repository.reponame },
      query: { from: lastCommit, limit: 2 }
    })

    if (error || !request)
      throw error

    if (data!.length > 1) {
      setLastCommit(data![data!.length - 1].id)
      setCommits((x) => [...x, ...data!])
    }
  }, [repository, lastCommit])

  return (
    <ul className="flex-1 min-h-0 overflow-auto">
      <button onClick={more}>more</button>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      <li>jflsakjf</li>
      {commits.map((c) =>
        <li key={c.id}>{c.msg}</li>
      )}
    </ul>
  )
}
