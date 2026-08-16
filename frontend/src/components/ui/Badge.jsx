export default function Badge({ children, variant = 'default' }) {
  const baseStyles = "inline-flex items-center gap-1 text-[11.5px] font-semibold px-2 py-0.5 rounded-[7px] border border-transparent";
  
  const variants = {
    default: "bg-ink-faint text-ink-soft border-ink-faint",
    verified: "bg-moss-soft text-moss border-[#4A6B4D]/30",
    unverified: "bg-gold-soft text-[#8a6420] border-[#D9A441]/40",
    pending: "bg-gold-soft text-[#8a6420] border-[#D9A441]/40",
    approved: "bg-moss-soft text-moss border-[#4A6B4D]/30",
    rejected: "bg-ink-faint text-ink-soft border-ink-faint",
    closed: "bg-rust-soft text-rust border-[#B5533C]/30",
    cond: "bg-ink/5 text-ink-soft border-ink-faint", // condition/category badge
  };

  return (
    <span className={`${baseStyles} ${variants[variant] || variants.default}`}>
      {children}
    </span>
  );
}
