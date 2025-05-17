import { useState } from 'react';
import styles from './dropdown.module.css';

interface DropdownProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function Dropdown({
  options,
  value,
  onChange,
  placeholder = 'Выберите...',
  className = ''
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => setIsOpen(!isOpen);
  const handleSelect = (value: string) => {
    onChange(value);
    setIsOpen(false);
  };

  const selectedLabel = options.find(opt => opt.value === value)?.label || '';

  return (
    <div className={`${styles.dropdownGroup} ${className}`}>
      <div className={styles.customDropdown}>
        <div
          className={`${styles.dropdownHeader} ${isOpen ? styles.open : ''}`}
          onClick={toggleDropdown}
        >
          <span className={`${styles.dropdownValue} ${!value ? styles.placeholder : ''}`}>
            {selectedLabel || placeholder}
          </span>
          <svg
            className={styles.dropdownIcon}
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d={isOpen ? "M5 15L10 10L15 15" : "M5 10L10 15L15 10"}
              stroke="#EEC287"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {isOpen && (
          <div className={styles.dropdownList}>
            {options.map((option) => (
              <div
                key={option.value}
                className={styles.dropdownItem}
                onClick={() => handleSelect(option.value)}
              >
                {option.label}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}