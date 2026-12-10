"use client";

import Link from "next/link";
import { ArrowLeftIcon } from "./Icons";

/** Goes back to the explorer with the user's filters intact when we came from it. */
export default function BackLink() {
  return (
    <Link
      href="/"
      onClick={(e) => {
        if (document.referrer.startsWith(window.location.origin) && window.history.length > 1) {
          e.preventDefault();
          window.history.back();
        }
      }}
      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
    >
      <ArrowLeftIcon width={15} height={15} />
      All resources
    </Link>
  );
}
