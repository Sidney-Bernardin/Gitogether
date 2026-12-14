import { cacheLife, cacheTag } from "next/cache";
import queries, { pool } from "../db/db";
import { RepositoryPage, Session } from "../views";
import { handleServerError, repositoryCodeUsernameReponameCodeCommitNamePathGet, repositoryCommitsUsernameReponameCommitsGet } from "../git"
import { notFound } from "next/navigation";
import { cache } from "react";

export const getRepositoryPage = cache(async (
  session: Session | undefined,
  username: string,
  reponame: string,
  commit: string,
): Promise<RepositoryPage> => {
  "use cache"
  cacheTag(`user:${username}:repository:${reponame}`)
  cacheLife("minutes")

  const repositoryPromise = queries.getRepositoryPage(pool, session, username, reponame)

  const gitRepositoryPromise = repositoryCodeUsernameReponameCodeCommitNamePathGet({
    path: { username, reponame, commit_name: commit, path: "" },
  })

  const gitCommitsPromise = repositoryCommitsUsernameReponameCommitsGet({
    path: { username, reponame },
    query: { limit: 2 },
  })


  const [repository, gitRepository, gitCommits] = await Promise.all([repositoryPromise, gitRepositoryPromise, gitCommitsPromise])
  handleServerError(gitRepository)
  handleServerError(gitCommits)

  if (!repository || gitRepository.response!.status === 404 || gitCommits.response!.status === 404)
    notFound()

  return { ...repository, ...gitRepository.data!, commits: gitCommits.data! }
})
