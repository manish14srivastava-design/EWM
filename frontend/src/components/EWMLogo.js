export default function EWMLogo({ size = "md", className = "" }) {
  const sizes = {
    sm: "w-10 h-10 text-xs",
    md: "w-16 h-16 text-base",
    lg: "w-24 h-24 text-2xl"
  };

  return (
    <div className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 shadow-[0_0_30px_rgba(234,179,8,0.4)] ${sizes[size]} ${className}`}>
      <span className="font-secondary font-bold tracking-wider text-blue-900">EWM</span>
    </div>
  );
}
