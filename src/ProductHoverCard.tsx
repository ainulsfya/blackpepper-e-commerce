import { useEffect, useState } from "react";
import { getProductValueAdded } from "./productValueAdded";

export type CartProductInput = {
  id: string;
  name: string;
  price: number;
  image?: string;
};

type ProductHoverCardProps = {
  productId?: string;
  productName: string;
  imageSrc: string;
  valueAddedImage?: string;
  price: number;
  imageHeight?: number | string;
  onAddToCart?: (product: CartProductInput) => void;
  children?: React.ReactNode;
};

export default function ProductHoverCard({
  productId,
  productName,
  imageSrc,
  valueAddedImage,
  price,
  imageHeight = 250,
  onAddToCart,
  children,
}: ProductHoverCardProps) {
  const [hovered, setHovered] = useState(false);
  const [vaImgError, setVaImgError] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const valueAdded = getProductValueAdded(productName);
  const resolvedVaImage = valueAddedImage || valueAdded.valueAddedImage;
  const showValueAddedPhoto = hovered && Boolean(resolvedVaImage) && !vaImgError;

  useEffect(() => {
    setVaImgError(false);
  }, [resolvedVaImage]);

  const handleAddClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();

    if (onAddToCart) {
      onAddToCart({
        id: productId || productName.toLowerCase().replace(/\s+/g, "-"),
        name: productName,
        price: Number(price),
        image: imageSrc,
      });
    }

    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        maxWidth: "340px",
        borderRadius: "12px",
        overflow: "hidden",
        backgroundColor: "#faf6ee",
        transition: "transform 0.25s ease, box-shadow 0.25s ease",
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        boxShadow: hovered
          ? "0 14px 28px rgba(36, 71, 35, 0.16)"
          : "0 4px 12px rgba(0, 0, 0, 0.06)",
      }}
    >
      {/* Image Area: swaps to full value-added photo on mouse hover */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "relative",
          width: "100%",
          height: typeof imageHeight === "number" ? `${imageHeight}px` : imageHeight,
          overflow: "hidden",
          cursor: "pointer",
        }}
      >
        <img
          src={imageSrc}
          alt={productName}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            opacity: showValueAddedPhoto ? 0 : 1,
            transition: "opacity 0.25s ease, transform 0.35s ease",
            transform: hovered ? "scale(1.03)" : "scale(1)",
          }}
        />

        {resolvedVaImage && !vaImgError && (
          <img
            src={resolvedVaImage}
            alt={`${productName} value added`}
            onError={() => setVaImgError(true)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              opacity: showValueAddedPhoto ? 1 : 0,
              transition: "opacity 0.25s ease, transform 0.35s ease",
              transform: hovered ? "scale(1.03)" : "scale(1)",
            }}
          />
        )}
      </div>

      {/* Card Footer */}
      <div
        style={{
          padding: "14px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          backgroundColor: "#faf6ee",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            gap: "8px",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#1c2b1d" }}>
            {productName}
          </h3>
          <span
            style={{
              fontSize: "14px",
              fontWeight: 700,
              color: "#244723",
              whiteSpace: "nowrap",
            }}
          >
            RM {Number(price).toFixed(2)}
          </span>
        </div>

        {onAddToCart && (
          <button
            type="button"
            onClick={handleAddClick}
            style={{
              width: "100%",
              padding: "10px 14px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "13.5px",
              color: "#ffffff",
              backgroundColor: addedFeedback ? "#2e6f40" : "#244723",
              transition: "background-color 0.2s ease",
            }}
          >
            {addedFeedback ? "Added to Cart ✓" : "Add to Cart"}
          </button>
        )}

        {children}
      </div>
    </div>
  );
}