import { ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function CustomSelect({ options, value, onChange, placeholder = 'Select...', className = '' }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const parentCardRef = useRef<HTMLElement | null>(null);
  const prevStylesRef = useRef<{ zIndex: string; overflow: string; position: string } | null>(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!dropdownRef.current) return;
    const parent = dropdownRef.current.closest('.glass-card, .card, .stat-card') as HTMLElement | null;
    parentCardRef.current = parent;
  }, []);

  useEffect(() => {
    const parent = parentCardRef.current ?? (dropdownRef.current?.closest('.glass-card, .card, .stat-card') as HTMLElement | null);
    if (!parent) return;

    if (isOpen) {
      prevStylesRef.current = {
        zIndex: parent.style.zIndex,
        overflow: parent.style.overflow,
        position: parent.style.position,
      };

      if (!parent.style.position) parent.style.position = 'relative';
      parent.style.zIndex = '9999';
      parent.style.overflow = 'visible';
    } else if (prevStylesRef.current) {
      parent.style.zIndex = prevStylesRef.current.zIndex;
      parent.style.overflow = prevStylesRef.current.overflow;
      parent.style.position = prevStylesRef.current.position;
      prevStylesRef.current = null;
    }

    return () => {
      if (prevStylesRef.current && parent) {
        parent.style.zIndex = prevStylesRef.current.zIndex;
        parent.style.overflow = prevStylesRef.current.overflow;
        parent.style.position = prevStylesRef.current.position;
        prevStylesRef.current = null;
      }
    };
  }, [isOpen]);

  return (
    <div ref={dropdownRef} className={`relative ${className}`} style={{ zIndex: isOpen ? 9999 : 'auto' }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-zinc-900/50 border border-zinc-800/50 rounded-xl text-white text-left flex items-center justify-between hover:border-zinc-700/50 transition-all focus:outline-none focus:border-white/30 text-sm"
      >
        <span className="flex items-center gap-2">
          {selectedOption?.icon}
          <span className={!selectedOption ? 'text-gray-500' : ''}>
            {selectedOption?.label || placeholder}
          </span>
        </span>
        <ChevronDown 
          size={16} 
          className={`transition-transform text-gray-400 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {isOpen && (
        <div className="absolute w-full mt-2 bg-zinc-900 border border-zinc-800/50 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200" style={{ zIndex: 9999 }}>
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-3 text-left flex items-center gap-2 hover:bg-zinc-800/50 transition-colors text-sm ${
                  option.value === value ? 'bg-zinc-800/30 text-white' : 'text-gray-300'
                }`}
              >
                {option.icon}
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
