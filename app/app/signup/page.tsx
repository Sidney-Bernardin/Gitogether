import SignupForm, { FormSkeleton } from "@/components/SignupForm"
import Link from "next/link"
import { Suspense } from "react"
import { Button } from "@/components/ui/button"

export default function Signup() {
  return (
    <div>
      <h1>Signup</h1>
      <Button>
        Foo
      </Button>

      <Link href="/signin" className="underline">
        signin
      </Link>

      <Suspense fallback={<FormSkeleton />}>
        <SignupForm />
      </Suspense>
    </div>
  )
}
