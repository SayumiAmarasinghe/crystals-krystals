import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ItemGrid from '../components/ItemGrid';
import { PieceDetailModal } from '../components/search/PieceDetailModal';
import { fetchJewelryProducts } from '../components/search/fetchJewelryProducts';
import { filterJewelryProducts } from '../components/search/filterJewelryProducts';
import './ShopPages.css';

const categories = [
  'Earrings',
  'Necklaces',
  'Rings',
  'Armcuffs',
  'Hair Accessories',
  'Miscellaneous',
];

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('q') ?? '').trim();

  const [allPieces, setAllPieces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPiece, setSelectedPiece] = useState(null);

  useEffect(() => {
    if (!query) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    fetchJewelryProducts()
      .then((items) => {
        if (isMounted) setAllPieces(items);
      })
      .catch((err) => {
        if (isMounted) setError(err.message || 'Failed to load search results.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [query]);

  const matchingPieces = useMemo(
    () => (query ? filterJewelryProducts(allPieces, query) : []),
    [allPieces, query]
  );

  const handleClearSearch = () => {
    setSearchParams({});
  };

  if (!query) {
    return (
      <div className="shop-container shop-page">
        <main className="page-container">
          {categories.map((category) => (
            <ItemGrid key={category} categoryTitle={category} />
          ))}
        </main>
      </div>
    );
  }

  return (
    <div className="shop-container shop-page">
      <main className="page-container">
        <section className="category-section">
          <div className="search-results-banner">
            <h2>
              {loading
                ? `Searching for "${query}"...`
                : `Showing ${matchingPieces.length} ${
                    matchingPieces.length === 1 ? 'piece' : 'pieces'
                  } matching "${query}"`}
            </h2>
            <button
              type="button"
              className="items-view-toggle"
              onClick={handleClearSearch}
            >
              Clear search
            </button>
          </div>

          {loading ? (
            <div className="loading-state">Loading matching pieces...</div>
          ) : error ? (
            <div className="error-state">Error: {error}</div>
          ) : matchingPieces.length === 0 ? (
            <p className="empty-state">
              No pieces matched &ldquo;{query}&rdquo;. Try another material,
              category, or piece name.
            </p>
          ) : (
            <div className="product-grid-frame">
              <div className="product-grid product-grid-all">
                {matchingPieces.map((piece) => (
                  <div
                    key={piece.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedPiece(piece)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedPiece(piece);
                      }
                    }}
                    className="product-card"
                  >
                    <div className="image-wrapper">
                      {piece.imageUrl ? (
                        <img
                          src={piece.imageUrl}
                          alt={piece.name || 'Jewelry piece'}
                          className="product-image"
                        />
                      ) : (
                        <div className="no-image-placeholder">No Image</div>
                      )}
                    </div>

                    <div className="product-info">
                      <h3>{piece.name}</h3>
                      {piece.category && (
                        <p className="product-description">{piece.category}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <PieceDetailModal
          piece={selectedPiece}
          onClose={() => setSelectedPiece(null)}
        />
      </main>
    </div>
  );
};

export default Shop;