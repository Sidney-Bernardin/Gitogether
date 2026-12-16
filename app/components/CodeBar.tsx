import { RepositoryPage } from "@/lib/views"
import { Suspense } from "react"
import CodeBarCommits from "./CodeBarCommits"

export default function CodeBar(props: { repository: Promise<RepositoryPage> }) {
  return (
    <div className="
      bg-bg-b flex flex-col
      *:min-h-0 *:flex *:flex-col
    ">
      <div className="flex-1">
        <h2>Branches</h2>
        <hr />
        <Suspense fallback={<BranchesSkeleton />}>
          <Branches repository={props.repository} />
        </Suspense>
      </div>

      <div className="flex-2">
        <h2>Commits</h2>
        <hr />
        <Suspense fallback={<CodeBarCommitsSkeleton />}>
          <CodeBarCommits repository={props.repository} />
        </Suspense>
      </div>
    </div>
  )
}

async function Branches(props: { repository: Promise<RepositoryPage> }) {
  const repository = await props.repository

  return (
    <ul className="flex-1 min-h-0 overflow-auto">
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      <li>sjafl</li>
      {repository.branches.map((b, i) =>
        <li key={i}>{b}</li>
      )}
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

async function CodeBarCommitsSkeleton() {
  return (
    <ul className="flex flex-col gap-1 *:bg-pink-900 *:h-lh">
      <li />
      <li />
      <li />
      <li />
    </ul>
  )
}
