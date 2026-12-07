import { useEffect, useRef, useState } from "react";
import {
  getProductValueAdded,
  getProductBadge,
  getProductRefillNote,
} from "./productValueAdded";

type ProductHoverCardProps = {
  productId: string;
  productName: string;
  imageSrc: string;
  secondaryImageSrc?: string;
  videoSrc?: string;
  price: number;
  category?: string;
  size?: string;
  description?: string;
  onAddToCart: () => void;
  onSelectProduct?: () => void;
};

export default function ProductHoverCard({
  productId,
  productName,
  imageSrc,
  secondaryImageSrc,
  videoSrc,
  price,
  category,
  size,
  description,
  onAddToCart,
  onSelectProduct,
}: ProductHoverCardProps) {
  const [hovered, setHovered] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeImage =
    hovered && secondaryImageSrc ? secondaryImageSrc : imageSrc;
  const showVideo = Boolean(hovered && videoSrc);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (showVideo) {
      videoEl.currentTime = 0;
      videoEl.play().catch(() => {
        // Abaikan jika pelayar menyekat mainan automatik
      });
    } else {
      videoEl.pause();
    }
  }, [showVideo]);

  const displayDescription =
    description || getProductValueAdded(productName).highlights[0];
  const badgeLabel = getProductBadge(productName);
  const refillNote = getProductRefillNote(productName);

  const handleAddClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onAddToCart();
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 900);
  };

  return (
    <article
      data-product-id={productId}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onSelectProduct}
      style={{
        border: "1px solid #e7decb",
        borderRadius: "14px",
        padding: "14px",
        backgroundColor: "#ffffff",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: "12px",
        cursor: onSelectProduct ? "pointer" : "default",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "4 / 3",
          borderRadius: "10px",
          overflow: "hidden",
          backgroundColor: "#f6f0e4",
        }}
      >
        {badgeLabel && (
          <span
            style={{
              position: "absolute",
              top: "10px",
              left: "10px",
              backgroundColor: "#c85a17",
              color: "#ffffff",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              padding: "4px 10px",
              borderRadius: "999px",
              zIndex: 2,
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
            }}
          >
            {badgeLabel}
          </span>
        )}

        {videoSrc && (
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            loop
            playsInline
            preload="metadata"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: showVideo ? "block" : "none",
              zIndex: 1,
            }}
          />
        )}

        <img
          src={activeImage || "/images/piperine-logo.png"}
          alt={productName}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: showVideo ? "none" : "block",
          }}
        />
      </div>

      <div style={{ flex: 1 }}>
        {category && (
          <small style={{ color: "#6d6252", display: "block" }}>
            {category}
          </small>
        )}
        <h3 style={{ margin: "4px 0", fontSize: "16px" }}>{productName}</h3>
        {size && (
          <small style={{ color: "#7a7060", display: "block" }}>{size}</small>
        )}

        {refillNote && (
          <span
            style={{
              display: "inline-block",
              marginTop: "4px",
              padding: "2px 8px",
              fontSize: "11px",
              fontWeight: 600,
              color: "#2d5a27",
              backgroundColor: "#eef5ec",
              border: "1px solid #cfe0cb",
              borderRadius: "6px",
            }}
          >
            {refillNote}
          </span>
        )}

        {displayDescription && (
          <p
            style={{
              margin: "6px 0 10px",
              fontSize: "13px",
              lineHeight: "1.4",
              color: "#5c5346",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {displayDescription}
          </p>
        )}

        <strong style={{ color: "#2d5a27", fontSize: "15px" }}>
          RM {Number(price || 0).toFixed(2)}
        </strong>
      </div>

      <button
        type="button"
        onClick={handleAddClick}
        style={{
          width: "100%",
          padding: "10px 14px",
          borderRadius: "10px",
          border: "none",
          backgroundColor: "#2d5a27",
          color: "#ffffff",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        {addedFeedback ? "✓ Added" : "Add to Cart"}
      </button>
    </article>
  );
}