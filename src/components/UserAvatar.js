"use client";

import { useState } from "react";

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join("");
}

export default function UserAvatar({ user, size = 32, className = "" }) {
  const [broken, setBroken] = useState(false);
  const src = typeof user?.avatarUrl === "string" ? user.avatarUrl.trim() : "";
  const showImage = src && !broken;
  const px = { width: size, height: size };

  if (showImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={user?.name || "User"}
        width={size}
        height={size}
        className={`rounded-full object-cover bg-stone-100 ${className}`}
        style={px}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
      />
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-amber-100 font-bold text-amber-800 ${className}`}
      style={px}
      aria-label={user?.name || "User"}
    >
      <span style={{ fontSize: Math.max(10, Math.round(size * 0.38)) }}>{getInitials(user?.name)}</span>
    </span>
  );
}
