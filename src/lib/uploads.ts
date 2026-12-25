import { certContentType, certFilename, isAllowedCertFile, isImageFile } from "./certMedia";
import { storePublicFile } from "./storage";

const MAX_BYTES = 12 * 1024 * 1024;

/** Its message is shown as is in the admin. */
export class UploadError extends Error {}

/** Checks and stores a file sent from the admin. Returns its public address. */
export async function storeUpload(file: unknown, folder: "certs" | "moments"): Promise<string> {
  if (!(file instanceof File) || file.size === 0) throw new UploadError("Choisissez un fichier.");
  if (folder === "moments" ? !isImageFile(file) : !isAllowedCertFile(file)) {
    throw new UploadError(
      folder === "moments" ? "Choisissez une image JPG, PNG, WEBP ou GIF." : "Choisissez une image ou un PDF.",
    );
  }
  if (file.size > MAX_BYTES) throw new UploadError("Ce fichier dépasse 12 Mo.");
  const contentType = certContentType(file);
  return storePublicFile(
    `${folder}/${certFilename(file.name, contentType)}`,
    Buffer.from(await file.arrayBuffer()),
    contentType,
  );
}
