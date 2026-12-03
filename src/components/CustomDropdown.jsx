
import React, { useState, useRef, useEffect } from "react";
import "../pages/css/CustomDropdown.css"

function CustomDropdown({ value, options, onChange, className }) {

    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleSelect = (option) => {
        onChange(option.value);
        setIsOpen(false);
    };

    const selectedOption = options.find(
        (option) => option.value === value
    );

    return (
        <div
            className={`custom-dropdown ${className || ""}`}
            ref={dropdownRef}
        >
            <button
                type="button"
                className={`dropdown-button ${isOpen ? "active" : ""}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <span>
                    {selectedOption?.label || "Select"}
                </span>

                <span className={`dropdown-arrow ${isOpen ? "rotate" : ""}`}>
                    ▼
                </span>
            </button>

            {isOpen && (
                <div className="dropdown-menu">
                    {options.map((option) => (
                        <div
                            key={option.value}
                            className={`dropdown-option ${value === option.value ? "selected" : ""
                                }`}
                            onClick={() => handleSelect(option)}
                        >
                            <div className="dropdown-option-content">
                                {option.logo && (
                                    <img
                                        src={option.logo}
                                        alt={option.label}
                                        className="brand-logo"
                                    />
                                )}

                                <span>{option.label}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default CustomDropdown;
