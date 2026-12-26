import Link from "next/link";

export default function Home() {
  return (
    <div>
      <section className="border-b border-stone-200 bg-[linear-gradient(180deg,#fff7ed_0%,#fafaf9_100%)]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800">
              Community marketplace
            </p>
            <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
              Give pre-owned goods a second life.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-stone-600 sm:text-lg">
              OldHaat connects local buyers and sellers so useful items stay in use,
              not in landfill. List items, discover deals, and trade with confidence.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-md bg-amber-600 px-6 py-3 text-sm font-medium text-white hover:bg-amber-700"
              >
                Get started
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-md border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 hover:bg-stone-50"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { title: "Buy smart", desc: "Find quality pre-owned items from people nearby." },
                { title: "Sell easily", desc: "List items you no longer need and earn back value." },
                { title: "Trusted roles", desc: "Buyer, seller, and admin access with secure sign-in." },
                { title: "Community first", desc: "A simple marketplace built for local reuse." },
              ].map((item) => (
                <div key={item.title} className="rounded-xl bg-stone-50 p-4">
                  <h3 className="font-medium text-stone-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
