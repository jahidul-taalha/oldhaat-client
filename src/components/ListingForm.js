"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import StateBox from "@/components/StateBox";
import { CONDITIONS } from "@/components/ListingCard";
import { apiRequest } from "@/lib/api";

const uploadFile = async (file) => {
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });

  const res = await apiRequest("/listings/upload-image", {
    method: "POST",
    body: JSON.stringify({ image: base64 }),
  });
  return res.data?.url;
};

export default function ListingForm({ initial = {}, onSubmit, submitLabel = "Save listing", submitting }) {
  const [categories, setCategories] = useState([]);
  const [categoriesError, setCategoriesError] = useState("");
  const [form, setForm] = useState({
    title: initial.title || "",
    description: initial.description || "",
    price: initial.price ?? "",
    quantity: initial.quantity ?? 1,
    categoryId: initial.categoryId || "",
    condition: initial.condition || "good",
    images: initial.images || [],
    availability: initial.availability ?? true,
  });
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    apiRequest("/categories")
      .then((res) => setCategories(res.data || []))
      .catch((err) => setCategoriesError(err.message || "Could not load categories"));
  }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const addImageUrl = (url) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    if (form.images.length >= 6) {
      setImageError("You can add up to 6 images");
      return;
    }
    if (!form.images.includes(trimmed)) {
      setField("images", [...form.images, trimmed]);
    }
    setImageUrl("");
    setImageError("");
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Please select an image file");
      return;
    }
    setUploading(true);
    setImageError("");
    try {
      const url = await uploadFile(file);
      if (url) {
        addImageUrl(url);
        toast.success("Image uploaded.");
      }
    } catch (err) {
      const message = err.message || "Image upload failed";
      setImageError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const quantity = Math.max(0, Math.floor(Number(form.quantity)));
    onSubmit({
      ...form,
      price: Number(form.price),
      quantity,
      availability: quantity > 0 ? form.availability : false,
      categoryId: form.categoryId,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
      {categoriesError && <StateBox type="error" title={categoriesError} />}

      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-stone-700">Title</label>
        <input
          id="title" name="title" type="text" required minLength={3} maxLength={120}
          value={form.title} onChange={(e) => setField("title", e.target.value)}
          className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-stone-700">Description</label>
        <textarea
          id="description" name="description" required minLength={10} maxLength={5000} rows={5}
          value={form.description} onChange={(e) => setField("description", e.target.value)}
          className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="price" className="mb-1 block text-sm font-medium text-stone-700">Price (BDT)</label>
          <input
            id="price" name="price" type="number" required min="0" step="0.01"
            value={form.price} onChange={(e) => setField("price", e.target.value)}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
          />
        </div>
        <div>
          <label htmlFor="quantity" className="mb-1 block text-sm font-medium text-stone-700">Available quantity</label>
          <input
            id="quantity" name="quantity" type="number" required min="0" max="100000" step="1"
            value={form.quantity} onChange={(e) => setField("quantity", e.target.value)}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
          />
          <p className="mt-1 text-xs text-stone-500">Set 0 to mark out of stock.</p>
        </div>
        <div>
          <label htmlFor="categoryId" className="mb-1 block text-sm font-medium text-stone-700">Category</label>
          <select
            id="categoryId" name="categoryId" required
            value={form.categoryId} onChange={(e) => setField("categoryId", e.target.value)}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="condition" className="mb-1 block text-sm font-medium text-stone-700">Condition</label>
          <select
            id="condition" name="condition" required
            value={form.condition} onChange={(e) => setField("condition", e.target.value)}
            className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
          >
            {CONDITIONS.map((condition) => (
              <option key={condition} value={condition}>{condition.replace("-", " ")}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-lg border border-stone-200 bg-stone-50 p-4">
        <p className="text-sm font-medium text-stone-800">Images (1-6)</p>
        <p className="mt-1 text-xs text-stone-500">
          Upload to ImgBB or paste an image URL. Uploads require server-side IMGBB_API_KEY.
        </p>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="file" accept="image/*" onChange={handleFile} disabled={uploading}
            className="text-sm text-stone-700 file:mr-3 file:rounded-md file:border-0 file:bg-amber-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white"
          />
          <div className="flex flex-1 gap-2">
            <input
              type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/item.jpg"
              className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-amber-500 focus:ring-2"
            />
            <button
              type="button" onClick={() => addImageUrl(imageUrl)}
              className="shrink-0 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              Add
            </button>
          </div>
        </div>

        {uploading && <p className="mt-2 text-sm text-stone-600">Uploading image...</p>}
        {imageError && <p className="mt-2 text-sm text-red-700">{imageError}</p>}

        {form.images.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {form.images.map((url, idx) => (
              <div key={url + idx} className="relative aspect-square overflow-hidden rounded-md border border-stone-200 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Listing image ${idx + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setField("images", form.images.filter((_, i) => i !== idx))}
                  className="absolute right-1 top-1 rounded bg-red-600 px-1.5 text-xs text-white"
                  aria-label={`Remove image ${idx + 1}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm text-stone-700">
        <input
          type="checkbox" checked={form.availability}
          onChange={(e) => setField("availability", e.target.checked)}
          className="h-4 w-4 rounded border-stone-300 accent-amber-600"
        />
        Available for sale
      </label>

      <button
        type="submit"
        disabled={submitting || uploading || !form.categoryId}
        className="rounded-md bg-amber-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
