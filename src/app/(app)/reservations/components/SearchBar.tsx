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
      className="w-full rounded border px-3 py-2"
    />
  )
}