import React, { useEffect, useState } from 'react';
import { JewelryProduct } from './types';

interface PieceDetailModalProps {
  piece: JewelryProduct | null;
  onClose: () => void;
}

export const PieceDetailModal: React.FC<PieceDetailModalProps> = ({
  piece,
  onClose,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [piece?.id]);

  useEffect(() => {
    if (!piece) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (!piece.imageUrls.length) return;
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % piece.imageUrls.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex(
          (prev) => (prev - 1 + piece.imageUrls.length) % piece.imageUrls.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [piece, onClose]);

  if (!piece) return null;

  const photos =
    piece.imageUrls.length > 0
      ? piece.imageUrls
      : piece.imageUrl
      ? [piece.imageUrl]
      : [];
  const currentPhoto = photos[activeIndex];

  return (
    <div
      className="piece-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={piece.name}
      onClick={onClose}
    >
      <div className="piece-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="piece-modal-close"
          aria-label="Close piece details"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="piece-modal-gallery">
          <div className="piece-modal-stage">
            {currentPhoto ? (
              <img
                src={currentPhoto}
                alt={`${piece.name} photo ${activeIndex + 1}`}
                className="piece-modal-main-img"
              />
            ) : (
              <div className="piece-modal-placeholder">No photo available</div>
            )}

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  className="piece-modal-nav piece-modal-nav--prev"
                  aria-label="Previous photo"
                  onClick={() =>
                    setActiveIndex(
                      (prev) => (prev - 1 + photos.length) % photos.length
                    )
                  }
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="piece-modal-nav piece-modal-nav--next"
                  aria-label="Next photo"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % photos.length)
                  }
                >
                  ›
                </button>
              </>
            )}
          </div>

          {photos.length > 1 && (
            <div className="piece-modal-thumbs">
              {photos.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`piece-modal-thumb-btn ${
                    idx === activeIndex ? 'is-active' : ''
                  }`}
                  aria-label={`View photo ${idx + 1}`}
                >
                  <img src={url} alt={`${piece.name} thumbnail ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="piece-modal-info">
          <h2 className="piece-modal-title">{piece.name}</h2>

          <div className="piece-modal-meta">
            {piece.category && <span>Category: {piece.category}</span>}
            {piece.material && <span>Material: {piece.material}</span>}
            {piece.collection && <span>Collection: {piece.collection}</span>}
          </div>

          {piece.description && (
            <p className="piece-modal-description">{piece.description}</p>
          )}

          {piece.notes && (
            <div className="piece-modal-notes">
              <strong>Notes:</strong> {piece.notes}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};