export function CardField({
  label,
  value,
  onChange,
  placeholder,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
}) {
  const highlight = value.trim() === "";
  return (
    <div className="flex-1">
      <p className="text-sm font-medium text-neutral-700 mb-1">{label}</p>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-transparent ${highlight ? "border-red-400/70" : ""}`}
      />
    </div>
  );
}
