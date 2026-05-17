import { useState, useRef, useEffect } from "react";
import { FiChevronDown, FiX } from "react-icons/fi";

interface SearchableSelectProps {
  options: { id: number; label: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
}

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Selecione...",
  disabled = false,
  required = false,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.id.toString() === value);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = search.trim()
    ? options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  const handleSelect = (id: number) => {
    onChange(id.toString());
    setOpen(false);
    setSearch("");
  };

  const handleClear = () => {
    onChange("");
    setSearch("");
  };

  return (
    <div ref={wrapperRef} className="position-relative">
      <div className="input-group">
        <input
          type="text"
          className="form-control bg-light border-0"
          value={open ? search : selected?.label || ""}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!open) setOpen(true);
            if (!e.target.value && value) onChange("");
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          autoComplete="off"
        />
        {value && !disabled && (
          <button
            type="button"
            className="btn btn-light border-0"
            onClick={handleClear}
            tabIndex={-1}
          >
            <FiX size={14} />
          </button>
        )}
        <button
          type="button"
          className="btn btn-light border-0"
          onClick={() => setOpen(!open)}
          tabIndex={-1}
        >
          <FiChevronDown size={16} />
        </button>
      </div>

      {open && !disabled && (
        <div
          className="position-absolute w-100 bg-white shadow-sm border rounded-3 mt-1"
          style={{ zIndex: 1060, maxHeight: "200px", overflowY: "auto" }}
        >
          {filtered.length === 0 ? (
            <div className="p-2 text-muted small text-center">Nenhum resultado</div>
          ) : (
            filtered.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`d-block w-100 text-start px-3 py-2 border-0 bg-transparent ${
                  value === o.id.toString() ? "text-orange-brand fw-semibold" : ""
                }`}
                style={{ fontSize: "0.9rem" }}
                onClick={() => handleSelect(o.id)}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f8f9fa")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                {o.label}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
