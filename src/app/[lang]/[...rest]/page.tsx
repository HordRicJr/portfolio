import { notFound } from "next/navigation";

/** Any unknown address lands here, so the 404 keeps the site's header and language. */
export default function UnknownPage() {
  notFound();
}
