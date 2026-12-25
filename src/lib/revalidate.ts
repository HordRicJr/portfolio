import { revalidatePath } from "next/cache";

/** The public pages are cached: call this after every change made in the admin. */
export function refreshSite() {
  revalidatePath("/", "layout");
}
