import { useState } from "react";
import { getProductValueAdded, getProductBadge,
  getProductRefillNote, } from "./productValueAdded";

type ProductHoverCardProps = {
  productId: string;
  productName: string;
  imageSrc: string;
  secondaryImageSrc?: string;
  price: number;
  category?: string;
  size?: string;
  description?: string; // Optional custom description if passed from parent
  onAddToCart: () => void;
  onSelectProduct?: () => void;
};

export default function ProductHoverCard({
  productName,
  imageSrc,
  secondaryImageSrc,
  price,
  category,
  size,
  description,
  onAddToCart,
  onSelectProduct,
}: ProductHoverCardProps) {
  const [hovered, setHovered] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeImage =
    hovered && secondaryImageSrc ? secondaryImageSrc : imageSrc;

  // Uses passed description if available, otherwise pulls the first highlight from productValueAdded.ts
  const displayDescription =
    description || getProductValueAdded(productName).highlights[0];

  const handleAddClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onAddToCart();
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 900);
  };

  return (
    <article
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
          width: "100%",
          aspectRatio: "4 / 3",
          borderRadius: "10px",
          overflow: "hidden",
          backgroundColor: "#f6f0e4",
        }}
      >
        <img
          src={activeImage || "/images/piperine-logo.png"}
          alt={productName}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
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

        {/* Product Description */}
        {displayDescription && (
          <p
            style={{
              margin: "6px 0 10px",
              fontSize: "13px",
              lineHeight: "1.4",
              color: "#5c5346",
              display: "-webkit-box",
              WebkitLineClamp: 2, // Keeps card height neat at max 2 lines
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