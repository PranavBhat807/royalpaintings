"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import type { NationalityCurrencyOption } from "@/lib/nationalityCurrency";

interface NationalitySelectProps {
  options: NationalityCurrencyOption[];
  loadError?: string | null;
  selectedOption: NationalityCurrencyOption | null;
  onSelect: (option: NationalityCurrencyOption | null) => void;
  error?: string;
  onClearError: () => void;
}

export default function NationalitySelect({
  options,
  loadError,
  selectedOption,
  onSelect,
  error,
  onClearError,
}: NationalitySelectProps) {
  const [query, setQuery] = useState(selectedOption?.nationality ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const isUnavailable = Boolean(loadError) || options.length === 0;

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    // Show full list if input matches the already-selected nationality so user can switch easily
    if (
      !trimmed ||
      (selectedOption &&
        trimmed === selectedOption.nationality.toLowerCase())
    ) {
      return options;
    }
    return options.filter(
      (opt) =>
        opt.nationality.toLowerCase().includes(trimmed) ||
        opt.currencyCode.toLowerCase().includes(trimmed)
    );
  }, [options, query, selectedOption]);

  const handleSelectOption = (option: NationalityCurrencyOption) => {
    setQuery(option.nationality);
    onSelect(option);
    onClearError();
    setIsOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = e.target.value;
    setQuery(nextValue);
    setIsOpen(true);
    setActiveIndex(0);
    onClearError();

    const exactMatch = options.find(
      (opt) => opt.nationality.toLowerCase() === nextValue.trim().toLowerCase()
    );
    onSelect(exactMatch ?? null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isUnavailable) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(0);
      } else if (filteredOptions.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filteredOptions.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(Math.max(0, filteredOptions.length - 1));
      } else if (filteredOptions.length > 0) {
        setActiveIndex(
          (prev) => (prev - 1 + filteredOptions.length) % filteredOptions.length
        );
      }
    } else if (e.key === "Enter" && isOpen) {
      if (filteredOptions[activeIndex]) {
        e.preventDefault();
        handleSelectOption(filteredOptions[activeIndex]);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.children[activeIndex] as
      | HTMLElement
      | undefined;
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, isOpen]);

  return (
    <div className="fld" ref={containerRef}>
      <label htmlFor="authNationality">Nationality</label>

      {isUnavailable ? (
        <>
          <input
            id="authNationality"
            type="text"
            value=""
            disabled
            placeholder="Nationality list unavailable"
            className="is-error"
          />
          <small className="fld__err">
            {loadError ||
              "Unable to load nationalities right now. Please try again shortly."}
          </small>
        </>
      ) : (
        <>
          <div className="nat-select">
            <input
              id="authNationality"
              name="nationality"
              type="text"
              role="combobox"
              aria-expanded={isOpen}
              aria-controls="nationality-listbox"
              aria-autocomplete="list"
              autoComplete="off"
              placeholder="Search or select nationality (e.g. Indian)"
              value={query}
              onFocus={() => {
                setIsOpen(true);
                setActiveIndex(0);
              }}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              className={error ? "is-error" : ""}
              required
              data-cursor="link"
            />
            <button
              type="button"
              className={`nat-select__chevron ${isOpen ? "is-open" : ""}`}
              aria-label={
                isOpen ? "Close nationality list" : "Open nationality list"
              }
              onClick={() => {
                setIsOpen((prev) => !prev);
                setActiveIndex(0);
              }}
              data-cursor="link"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {isOpen && (
              <ul
                id="nationality-listbox"
                role="listbox"
                ref={listRef}
                className="nat-select__list"
              >
                {filteredOptions.length === 0 ? (
                  <li className="nat-select__empty">
                    No matching nationality found.
                  </li>
                ) : (
                  filteredOptions.map((opt, idx) => {
                    const isSelected =
                      selectedOption?.nationality === opt.nationality;
                    const isHighlighted = idx === activeIndex;
                    return (
                      <li
                        key={opt.nationality}
                        role="option"
                        aria-selected={isSelected}
                        className={`nat-select__option ${
                          isSelected ? "is-selected" : ""
                        } ${isHighlighted ? "is-highlighted" : ""}`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectOption(opt);
                        }}
                        onMouseEnter={() => setActiveIndex(idx)}
                        data-cursor="link"
                      >
                        <span className="nat-select__name">
                          {opt.nationality}
                        </span>
                        <span className="nat-select__curr">
                          {opt.currencyCode} ({opt.currencySymbol})
                        </span>
                      </li>
                    );
                  })
                )}
              </ul>
            )}
          </div>

          {selectedOption && (
            <div className="nat-currency-badge" aria-live="polite">
              <span className="nat-currency-badge__label">Currency</span>
              <span className="nat-currency-badge__val">
                {selectedOption.currencyCode} ({selectedOption.currencySymbol})
              </span>
            </div>
          )}

          {error && <small className="fld__err">{error}</small>}
        </>
      )}
    </div>
  );
}
