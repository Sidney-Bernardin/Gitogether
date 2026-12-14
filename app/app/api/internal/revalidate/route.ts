import { tryAsync } from "@/lib/errors";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import * as z from "zod";

const revalidateSchema = z.object({
  tags: z.array(z.string()).optional(),
  path: z.string().optional(),
  pathType: z.union([z.literal("page"), z.literal("layout")]).optional()
})

export async function POST(request: NextRequest) {

  // Get request body as JSON.
  const [json, err] = await tryAsync(request.json())
  if (err)
    return NextResponse.json(err.message, { status: 400 })

  // Parse the JSON as the correct schema.
  const { data, error } = revalidateSchema.safeParse(json)
  if (error)
    return NextResponse.json(z.flattenError(error), { status: 400 })

  // Revalidate each tag.
  data.tags?.forEach((tag) =>
    revalidateTag(tag, { expire: 0 }))

  // Revalidate the path.
  if (data.path)
    revalidatePath(data.path, data.pathType)

  return new NextResponse(null, { status: 204 })
}
