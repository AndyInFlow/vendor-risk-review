import { NextResponse } from "next/server";
import { isLiveReviewEnabled } from "@/lib/live-review";
import { maxFiles, maxUploadBytes, maxUploadLabel } from "@/lib/vendor-review";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  if (!isLiveReviewEnabled()) return problem("Live uploads are available in local operator mode.", 403);
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data;")) {
    return problem("Send evidence files using multipart form data.", 400);
  }

  // Allow multipart boundaries and headers in addition to the file bytes.
  if (Number(request.headers.get("content-length")) > maxUploadBytes + 65536) {
    return problem(`Keep the packet under ${maxUploadLabel}.`, 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return problem("The evidence packet could not be read. Select the files again.", 400);
  }
  const files = form.getAll("evidence").filter((item): item is File => item instanceof File);
  if (files.length < 1 || files.length > maxFiles) return problem(`Select 1 to ${maxFiles} evidence files.`, 400);
  if (files.reduce((sum, file) => sum + file.size, 0) > maxUploadBytes) {
    return problem(`Keep the packet under ${maxUploadLabel}.`, 413);
  }

  const { extractContractText, EmptyContractTextError, UnsupportedContractFileError } = await import("@/lib/contract-review/extract-text");
  try {
    const documents = await Promise.all(files.map(async (file) => {
      const extracted = await extractContractText(file);
      return { fileName: extracted.fileName, extractedText: extracted.text, truncated: extracted.truncated };
    }));
    return NextResponse.json({ documents }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof UnsupportedContractFileError || error instanceof EmptyContractTextError) {
      return problem(`${error.fileName}: ${error.message}`, 400);
    }
    throw error;
  }
}

function problem(message: string, status: number): Response {
  return NextResponse.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
}
