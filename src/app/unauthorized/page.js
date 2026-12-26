import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-medium text-amber-700">403</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-stone-900">Access denied</h1>
      <p className="mt-4 text-stone-600">
        You don&apos;t have permission to view this page with your current role.
      </p>
      <Link
        href="/dashboard"
        className="mt-8 rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700"
      >
        Go to dashboard
      </Link>
    </div>
  );
}
