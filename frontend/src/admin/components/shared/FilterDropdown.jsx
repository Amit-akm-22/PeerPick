import { ChevronDown } from 'lucide-react';

/**
 * FilterDropdown — a styled <select> wrapper for filter controls.
 *
 * Props:
 *   value: string
 *   onChange: fn
 *   options: [{ value, label }]
 *   placeholder: string (shown when value is empty)
 */
export default function FilterDropdown({ value, onChange, options = [], placeholder = 'All', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-base appearance-none pr-8 cursor-pointer"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-surface-500 pointer-events-none"
      />
    </div>
  );
}
