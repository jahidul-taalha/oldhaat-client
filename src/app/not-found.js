import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
      <p className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
        404 error
      </p>
      <h1 className="mt-5 text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-stone-600 sm:text-base">
        The page you are looking for does not exist or may have been moved. You can head back to the marketplace and continue browsing.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700"
        >
          Back to homepage
        </Link>
        <Link
          href="/#marketplace"
          className="inline-flex items-center justify-center rounded-md border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          Browse listings
        </Link>
      </div>
    </div>
  );
}
