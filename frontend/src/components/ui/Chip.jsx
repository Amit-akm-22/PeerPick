export default function Chip({ children, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-[7px] text-[13px] font-medium border transition-colors
        ${selected 
          ? 'bg-moss text-paper border-moss' 
          : 'bg-white text-ink border-ink-faint hover:border-ink-soft'
        }`}
    >
      {children}
    </button>
  );
}
