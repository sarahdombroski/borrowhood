"use client"

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder = "Search items..." }: SearchBarProps) {
  return (
    <input 
      type="search"
      role="searchbox"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border border-[var(--primary-color)]/15 bg-white px-4 py-3 text-[var(--ink-color)] outline-none transition placeholder:text-[var(--foreground)]/60 focus:border-[var(--primary-color)] focus:ring-2 focus:ring-[var(--blue-color)]"
    />
  )
}
