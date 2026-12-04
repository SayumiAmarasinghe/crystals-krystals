import { useRef, useState, useEffect, useMemo } from "react";
import { usePiecesByCategory } from "../hooks/usePiecesByCategory.js";
import {
  getPieceName,
  getPieceDescription,
  getPiecePhotoUrl,
  getPlainText,
} from "../utils.js";
import { PieceDetailModal } from "./search/PieceDetailModal.jsx";
import "./ItemGrid.css";

function getPieceIdentifier(piece, index) {
  return String(piece?.documentId ?? piece?.id ?? index);
}

function extractPhotoUrls(piece) {
  const attrs = piece?.attributes ?? piece ?? {};
  const rawPhotos = Array.isArray(attrs.Photo)
    ? attrs.Photo
    : Array.isArray(attrs.Photo?.data)
      ? attrs.Photo.data.map((item) => item.attributes ?? item)
      : attrs.Photo
        ? [attrs.Photo]
        : [];

  const urls = rawPhotos
    .map(
      (photo) =>
        photo?.formats?.large?.url ??
        photo?.formats?.medium?.url ??
        photo?.url ??
        photo?.formats?.thumbnail?.url
    )
    .filter(Boolean);

  if (urls.length > 0) return urls;
  const fallback = getPiecePhotoUrl(piece);
  return fallback ? [fallback] : [];
}

function toModalProduct(piece, index) {
  const attrs = piece?.attributes ?? piece ?? {};
  const identifier = getPieceIdentifier(piece, index);
  const imageUrls = extractPhotoUrls(piece);

  return {
    id: identifier,
    documentId: piece?.documentId,
    name: getPieceName(piece) || "Untitled Piece",
    category: attrs.category?.Name ?? attrs.category?.data?.attributes?.Name ?? "",
    material: attrs.material?.Name ?? attrs.material?.data?.attributes?.Name ?? "",
    collection: attrs.Collection ?? "",
    description: getPlainText(getPieceDescription(piece)),
    notes: attrs.Notes ? getPlainText(attrs.Notes) : undefined,
    imageUrl: getPiecePhotoUrl(piece) || imageUrls[0],
    imageUrls,
    href: window.location.pathname,
    featured: Boolean(attrs.featured),
  };
}

export default function ItemGrid({
  categoryTitle,
  material,
  featured = false,
  photosOnly = false,
  layout = "carousel",
}) {
  const { items, loading, error } = usePiecesByCategory(
    categoryTitle,
    material,
    featured
  );

  const heading = featured
    ? categoryTitle || "Featured Items"
    : material
      ? `${material} ${categoryTitle}`
      : categoryTitle;

  const railRef = useRef(null);

  const [showAll, setShowAll] = useState(false);
  const [canScroll, setCanScroll] = useState(false);
  const [highlightedId, setHighlightedId] = useState(null);
  const [selectedPiece, setSelectedPiece] = useState(null);

  const isCarousel = layout === "carousel";
  const showGrid = !isCarousel || showAll;

  const requestedPieceId = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("piece");
  }, []);

  useEffect(() => {
    const checkScrollability = () => {
      const rail = railRef.current;
      if (rail) {
        setCanScroll(rail.scrollWidth > rail.clientWidth);
      }
    };

    checkScrollability();
    window.addEventListener("resize", checkScrollability);
    return () => window.removeEventListener("resize", checkScrollability);
  }, [items, showGrid]);

  useEffect(() => {
    if (!requestedPieceId || items.length === 0) return;

    const matchIndex = items.findIndex(
      (piece, idx) => getPieceIdentifier(piece, idx) === requestedPieceId
    );
    if (matchIndex === -1) return;

    const matchedPiece = items[matchIndex];
    const matchedId = getPieceIdentifier(matchedPiece, matchIndex);

    if (isCarousel) {
      setShowAll(true);
    }
    setHighlightedId(matchedId);
    setSelectedPiece(toModalProduct(matchedPiece, matchIndex));

    const timer = window.setTimeout(() => {
      const el = document.getElementById(`piece-${CSS.escape(matchedId)}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 80);

    const clearHighlightTimer = window.setTimeout(() => {
      setHighlightedId((current) => (current === matchedId ? null : current));
    }, 3000);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearHighlightTimer);
    };
  }, [requestedPieceId, items, isCarousel]);

  function scrollItems(direction) {
    const rail = railRef.current;
    if (!rail || items.length === 0) return;

    const cardWidth = rail.children[0]?.getBoundingClientRect().width || 0;
    const gap = parseFloat(window.getComputedStyle(rail).columnGap) || 0;
    const itemStep = cardWidth + gap;
    if (!itemStep) return;

    const currentIndex = Math.round(rail.scrollLeft / itemStep);
    const nextIndex = Math.max(0, Math.min(currentIndex + direction, items.length - 1));

    rail.scrollTo({
      left: rail.children[nextIndex].offsetLeft - rail.offsetLeft,
      behavior: "smooth",
    });
  }

  if (loading) return <div className="loading-state">Loading {heading}...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;

  return (
    <section className="category-section">
      <h2>{heading}</h2>

      {items.length === 0 ? (
        <p className="empty-state">
          No pieces available in {heading} right now. Check back soon!
        </p>
      ) : (
        <>
          {isCarousel && (
            <div className="item-grid-toolbar">
              <button
                type="button"
                className="items-view-toggle"
                aria-expanded={showAll}
                onClick={() => setShowAll((current) => !current)}
              >
                {showAll ? "Show carousel" : "Show all"}
              </button>
            </div>
          )}

          <div className="product-grid-frame">
            <div
              ref={railRef}
              className={
                showGrid
                  ? "product-grid product-grid-all"
                  : "product-grid product-grid-carousel"
              }
            >
              {items.map((piece, index) => {
                const pieceId = getPieceIdentifier(piece, index);
                const name = getPieceName(piece);
                const description = getPieceDescription(piece);
                const photoUrl = getPiecePhotoUrl(piece);
                const isHighlighted = highlightedId === pieceId;

                return (
                  <div
                    key={pieceId}
                    id={`piece-${pieceId}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setHighlightedId(pieceId);
                      setSelectedPiece(toModalProduct(piece, index));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setHighlightedId(pieceId);
                        setSelectedPiece(toModalProduct(piece, index));
                      }
                    }}
                    className={`product-card ${
                      isHighlighted ? "product-card--highlighted" : ""
                    }`}
                  >
                    <div className="image-wrapper">
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt={name || "Jewelry piece"}
                          className="product-image"
                        />
                      ) : (
                        <div className="no-image-placeholder">No Image</div>
                      )}
                    </div>

                    {!photosOnly && (
                      <div className="product-info">
                        <h3>{name}</h3>
                        <p className="product-description">
                          {getPlainText(description)}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {isCarousel && !showAll && canScroll && (
              <div className="carousel-controls">
                <button
                  type="button"
                  className="carousel-arrow"
                  aria-label={`Show previous ${(heading || "featured").toLowerCase()} items`}
                  onClick={() => scrollItems(-1)}
                >
                  <span
                    className="arrow-icon arrow-icon-previous"
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  className="carousel-arrow"
                  aria-label={`Show next ${(heading || "featured").toLowerCase()} items`}
                  onClick={() => scrollItems(1)}
                >
                  <span
                    className="arrow-icon arrow-icon-next"
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}
          </div>
        </>
      )}

      <PieceDetailModal
        piece={selectedPiece}
        onClose={() => setSelectedPiece(null)}
      />
    </section>
  );
}