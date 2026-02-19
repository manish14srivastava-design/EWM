export default function EWMLogo({ size = "md", className = "" }) {
  const sizes = {
    sm: "w-12 h-12",
    md: "w-20 h-20",
    lg: "w-32 h-32"
  };

  return (
    <div className={`inline-flex items-center justify-center ${sizes[size]} ${className}`}>
      <img 
        src="https://customer-assets.emergentagent.com/job_ewm-platform/artifacts/jb1jfopu_IMG_20260219_152732_565.jpg"
        alt="Earn With Manish Logo"
        className="w-full h-full object-contain"
      />
    </div>
  );
}
