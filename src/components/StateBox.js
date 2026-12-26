export default function StateBox({ type = "empty", title, message, action }) {
  const styles = {
    loading: "border-stone-200 bg-white text-stone-600",
    error: "border-red-200 bg-red-50 text-red-800",
    empty: "border-stone-200 bg-white text-stone-600",
  };

  return (
    <div className={`rounded-xl border p-8 text-center ${styles[type] || styles.empty}`}>
      <p className="text-sm font-medium">{title}</p>
      {message && <p className="mt-2 text-sm opacity-80">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
