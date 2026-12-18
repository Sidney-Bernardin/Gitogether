import CodeBar from "@/components/CodeBar"
import { Suspense } from "react"

export default function CodeLayout(props: LayoutProps<"/[username]/[reponame]/code">) {
  return (
    <div className="flex">
      <Suspense fallback={<span>branches...</span>}>
        <CodeBar params={props.params} />
      </Suspense>
      {props.children}
    </div>
  )
}
