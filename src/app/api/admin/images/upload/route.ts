import { NextRequest, NextResponse } from "next/server";
import { uploadImageToStorage, validateImageFile } from "@/lib/cloudinary";
import { validateAdminAuth } from "@/lib/auth-guard";

export async function POST(req: NextRequest) {
  try {
    const auth = validateAdminAuth(req);
    if (!auth.isAuthorized) {
      return auth.errorResponse!;
    }

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    const folder = (formData.get("folder") as string) || "kashivindhya/hotels";

    if (!files || files.length === 0) {
      // Check single file alias
      const single = formData.get("file") as File;
      if (single) {
        files.push(single);
      } else {
        return NextResponse.json(
          { error: "No files uploaded. Provide 'files' or 'file' in FormData." },
          { status: 400 }
        );
      }
    }

    const uploadResults = [];

    for (const file of files) {
      const mimeType = file.type || "image/jpeg";
      const size = file.size;

      const validation = validateImageFile(mimeType, size);
      if (!validation.isValid) {
        return NextResponse.json(
          { error: `File '${file.name}' failed validation: ${validation.error}` },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploaded = await uploadImageToStorage({
        buffer,
        filename: file.name,
        mimeType,
        folder,
      });

      uploadResults.push({
        filename: file.name,
        ...uploaded,
      });
    }

    const hasMock = uploadResults.some((img) => img.isMock);

    return NextResponse.json({
      success: true,
      count: uploadResults.length,
      images: uploadResults,
      ...(hasMock
        ? {
            warning:
              "Mock storage mode active. Images stored as preview Data-URIs. Configure Cloudinary credentials for cloud persistence.",
          }
        : {}),
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Image upload failed", details: String(error) },
      { status: 500 }
    );
  }
}
