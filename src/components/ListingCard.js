import Link from "next/link";

export const CONDITIONS = ["new", "like-new", "good", "fair", "for-parts"];

export const formatPrice = (price) =>
  typeof price === "number"
    ? price.toLocaleString(undefined, { style: "currency", currency: "USD" })
    : String(price ?? "");

export default function ListingCard({ listing }) {
  const image = listing.images?.[0];

  return (
    <Link
      href={`/listings/${listing._id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">
            No image
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 font-medium text-stone-900">{listing.title}</h3>
          <span className="shrink-0 rounded-md bg-amber-50 px-2 py-1 text-sm font-semibold text-amber-800">
            {formatPrice(listing.price)}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-stone-600">{listing.description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-xs text-stone-500">
          <span className="rounded bg-stone-100 px-2 py-1 capitalize">
            {listing.condition?.replace("-", " ")}
          </span>
          {listing.category?.name && <span>{listing.category.name}</span>}
          {listing.seller?.shopName && (
            <span className="ml-auto truncate">by {listing.seller.shopName}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
