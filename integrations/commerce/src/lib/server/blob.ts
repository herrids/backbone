import "server-only";
import { BlobError } from "@vercel/blob";
import { getVercelOidcToken } from "@vercel/oidc";

export function blobUploadErrorMessage(error: unknown) {
  if (!(error instanceof BlobError)) return null;
  let message = error.message;
  for (const secret of [
    process.env.BLOB_READ_WRITE_TOKEN,
    process.env.VERCEL_OIDC_TOKEN,
  ]) {
    if (secret) message = message.replaceAll(secret, "[ausgeblendet]");
  }
  message = message
    .replace(/vercel_blob_rw_[a-zA-Z0-9_-]+/g, "[ausgeblendet]")
    .replace(
      /\beyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/g,
      "[ausgeblendet]",
    );
  return `Bild-Upload fehlgeschlagen: ${message.slice(0, 600)}`;
}

export async function hasBlobCredentials() {
  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) return true;
  if (!process.env.BLOB_STORE_ID?.trim()) return false;

  try {
    // Match the Blob SDK: Vercel may supply OIDC through the request context,
    // and local development tokens may need to be refreshed.
    return Boolean((await getVercelOidcToken()).trim());
  } catch {
    return false;
  }
}
