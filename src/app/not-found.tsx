import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-[#777B73]">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-[#292D29]">Page not found</h1>
      <p className="mt-2 text-sm text-[#777B73]">
        The topic, pattern, or route you requested does not exist in DSA Nexus.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/topics"
          className="rounded-md bg-[#526B55] px-4 py-2 text-sm font-medium text-white hover:bg-[#435946]"
        >
          Explore Topics
        </Link>
        <Link
          href="/"
          className="rounded-md border border-[#E4E1D9] bg-white px-4 py-2 text-sm font-medium text-[#292D29] hover:bg-[#EFECE4]"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
