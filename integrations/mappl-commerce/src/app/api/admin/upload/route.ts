import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { getAdmin } from "@/lib/server/auth";
import { blobUploadErrorMessage, hasBlobCredentials } from "@/lib/server/blob";
import { assertOrigin, safeError, rateLimit } from "@/lib/server/security";
import { ShopError } from "@/lib/commerce/rules";
export async function POST(request: Request) {
  let stage = "authorization";
  try {
    assertOrigin(request);
    const admin = await getAdmin();
    if (!admin)
      return Response.json({ error: "Nicht autorisiert." }, { status: 401 });
    stage = "rate-limit";
    await rateLimit(`upload:${admin.id}`, 30);
    stage = "configuration";
    if (!(await hasBlobCredentials()))
      throw new ShopError(
        process.env.BLOB_STORE_ID?.trim()
          ? "Die Anmeldung am Bildspeicher fehlt. Bitte die Vercel-Verbindung für diese Umgebung prüfen; lokal die Entwicklungsvariablen von Vercel laden und den Server neu starten."
          : "Der Bildspeicher ist mit dieser Umgebung nicht verbunden. Bitte den öffentlichen Blob-Store mit dem Vercel-Projekt verbinden und neu deployen.",
        503,
      );
    if (Number(request.headers.get("content-length")) > 4300000)
      throw new ShopError("Bilder dürfen maximal 4 MB groß sein.", 413);
    stage = "read-file";
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > 4000000)
      throw new ShopError("Bitte ein Bild mit maximal 4 MB auswählen.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const png =
      bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
    const jpg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const webp =
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
    const type = png
      ? "image/png"
      : jpg
        ? "image/jpeg"
        : webp
          ? "image/webp"
          : "";
    if (!type || type !== file.type)
      throw new ShopError("Erlaubt sind geprüfte JPG-, PNG- und WebP-Bilder.");
    stage = "blob-upload";
    const result = await put(
      `club/${randomUUID()}.${png ? "png" : jpg ? "jpg" : "webp"}`,
      Buffer.from(bytes),
      { access: "public", contentType: type, addRandomSuffix: false },
    );
    return Response.json({ url: result.url });
  } catch (e) {
    const blobMessage =
      stage === "blob-upload" ? blobUploadErrorMessage(e) : null;
    if (!(e instanceof ShopError))
      console.error("image_upload_failed", {
        stage,
        errorType: e instanceof Error ? e.constructor.name : typeof e,
        ...(blobMessage ? { detail: blobMessage } : {}),
      });
    if (blobMessage)
      return Response.json({ error: blobMessage }, { status: 502 });
    const { error, status } = safeError(e);
    return Response.json({ error }, { status });
  }
}
