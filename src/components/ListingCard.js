import Image from "next/image";
import Link from "next/link";

export const CONDITIONS = ["new", "like-new", "good", "fair", "for-parts"];

export const formatPrice = (price) => {
  if (typeof price !== "number") return String(price ?? "");
  return `\u09F3${price.toLocaleString("en-BD")}`;
};

export default function ListingCard({ listing, priority = false }) {
  const image = listing.images?.[0];
  const location = listing.location || listing.seller?.location;

  return (
    <Link
      href={`/listings/${listing._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        {image ? (
          <Image
            src={image}
            alt={listing.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={priority}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">
            No image
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium capitalize text-stone-700 shadow-sm">
          {listing.condition?.replace("-", " ")}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-base font-semibold text-stone-900">{listing.title}</h3>
          <span className="shrink-0 rounded-md bg-amber-50 px-2 py-1 text-sm font-semibold text-amber-800">
            {formatPrice(listing.price)}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600">{listing.description}</p>
        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-500">
          {listing.category?.name && <span>{listing.category.name}</span>}
          {location && <span>{location}</span>}
          {listing.seller?.shopName && <span>Seller: {listing.seller.shopName}</span>}
        </div>
        <div className="mt-5 flex items-center justify-between">
          {(() => {
            const qty = typeof listing.quantity === "number" ? listing.quantity : (listing.availability === false ? 0 : 1);
            const out = qty <= 0;
            return <span className={`text-xs font-medium ${out ? "text-red-600" : "text-emerald-700"}`}>{out ? "Out of stock" : `${qty} available`}</span>;
          })()}
          <span className="inline-flex items-center rounded-md bg-stone-900 px-3 py-2 text-sm font-medium text-white transition group-hover:bg-amber-700">
            View Details
          </span>
        </div>
      </div>
    </Link>
  );
}
