import React, { useEffect, useMemo, useRef, useState } from 'react';
import { fetchJewelryProducts } from './fetchJewelryProducts';
import { filterJewelryProducts } from './filterJewelryProducts';
import { JewelryProduct } from './types';

interface JewelrySearchProps {
  /** Optional: pass preloaded products to skip fetching inside this component */
  products?: JewelryProduct[];
  /** Optional: custom navigation handler (e.g., React Router navigate) */
  onNavigate?: (url: string) => void;
  shopPath?: string;
  placeholder?: string;
  className?: string;
}

export const JewelrySearch: React.FC<JewelrySearchProps> = ({
  products: externalProducts,
  onNavigate,
  shopPath = '/shop',
  placeholder = 'Search Jewelry...',
  className = '',
}) => {
  const [catalog, setCatalog] = useState<JewelryProduct[]>(externalProducts ?? []);
  const [isCatalogLoading, setIsCatalogLoading] = useState(!externalProducts);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);

  // Sync if parent passes updated products prop
  useEffect(() => {
    if (externalProducts) {
      setCatalog(externalProducts);
      setIsCatalogLoading(false);
    }
  }, [externalProducts]);

  // Fetch from Strapi once if products weren't passed in via props
  useEffect(() => {
    if (externalProducts) return;

    let isMounted = true;
    setIsCatalogLoading(true);

    fetchJewelryProducts()
      .then((items) => {
        if (isMounted) setCatalog(items);
      })
      .catch((err) => {
        console.error('Error loading Strapi catalog for search:', err);
      })
      .finally(() => {
        if (isMounted) setIsCatalogLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [externalProducts]);

  // Debounce user typing (200ms)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 200);

    return () => window.clearTimeout(timer);
  }, [query]);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const matches = useMemo(
    () => filterJewelryProducts(catalog, debouncedQuery),
    [catalog, debouncedQuery]
  );

  const previewItems = matches.slice(0, 4);
  const showDropdown = isOpen && query.trim().length > 0;
  const allResultsUrl = `${shopPath}?q=${encodeURIComponent(query.trim())}`;

  const goToUrl = (url: string) => {
    setIsOpen(false);
    setQuery('');
    if (onNavigate) {
      onNavigate(url);
    } else {
      window.location.assign(url);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    goToUrl(allResultsUrl);
  };

  return (
    <div ref={wrapperRef} className={`search-bar ${className}`}>
      {/* Pill Search Input + Search Button */}
      <form role="search" onSubmit={handleSubmit} className="search-form">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            const nextValue = e.target.value;
            setQuery(nextValue);
            setIsOpen(Boolean(nextValue.trim()));
          }}
          onFocus={() => {
            if (query.trim()) setIsOpen(true);
          }}
          placeholder={placeholder}
          aria-label="Search Jewelry"
          aria-expanded={showDropdown}
          className="search-input"
        />

        <button
          type="submit"
          aria-label="Submit search"
          className="search-submit-btn"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            width="14"
            height="14"
          >
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path strokeLinecap="round" d="M12.5 12.5L17 17" />
          </svg>
        </button>
      </form>

      {/* Live Dropdown Preview */}
      {showDropdown && (
        <div
          role="region"
          aria-label="Search suggestions"
          className="search-dropdown"
        >
          {isCatalogLoading ? (
            <p className="search-status-text">Loading jewelry catalog...</p>
          ) : previewItems.length === 0 ? (
            <p className="search-status-text">
              No pieces matched &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="search-results-list">
              {previewItems.map((item) => {
                const subtitle = [item.category, item.material]
                  .filter(Boolean)
                  .join(' • ');

                return (
                  <li key={item.id} className="search-result-item">
                    <a
                      href={item.href}
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          goToUrl(item.href);
                        } else {
                          setIsOpen(false);
                          setQuery('');
                        }
                      }}
                      className="search-result-link"
                    >
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="search-result-thumb"
                        />
                      ) : (
                        <span className="search-result-thumb search-result-thumb--placeholder" />
                      )}

                      <div className="search-result-meta">
                        <div className="search-result-header">
                          <p className="search-result-title">{item.name}</p>
                        </div>
                        {subtitle && (
                          <p className="search-result-subtitle">{subtitle}</p>
                        )}
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="search-dropdown-footer">
            <a
              href={allResultsUrl}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  goToUrl(allResultsUrl);
                } else {
                  setIsOpen(false);
                  setQuery('');
                }
              }}
              className="search-view-all"
            >
              View all results ({matches.length})
            </a>
          </div>
        </div>
      )}
    </div>
  );
};