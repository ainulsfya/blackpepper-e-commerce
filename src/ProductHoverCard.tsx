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
      {/* Image + Hover Overlay Area */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        tabIndex={0}
        style={{
          position: "relative",
          width: "100%",
          height: typeof imageHeight === "number" ? `${imageHeight}px` : imageHeight,
          overflow: "hidden",
          outline: "none",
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
            transition: "transform 0.35s ease, filter 0.3s ease",
            transform: hovered ? "scale(1.05)" : "scale(1)",
            filter: hovered ? "brightness(0.42)" : "brightness(1)",
          }}
        />

        {/* Mouse Hover Value-Added Panel */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "16px",
            color: "#fffdf8",
            background:
              "linear-gradient(to top, rgba(20, 38, 20, 0.95) 0%, rgba(20, 38, 20, 0.78) 65%, rgba(20, 38, 20, 0.2) 100%)",
            opacity: hovered ? 1 : 0,
            pointerEvents: hovered ? "auto" : "none",
            transition: "opacity 0.25s ease",
          }}
        >
          <span
            style={{
              alignSelf: "flex-start",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              backgroundColor: "#d9822b",
              color: "#ffffff",
              padding: "4px 9px",
              borderRadius: "999px",
              marginBottom: "8px",
            }}
          >
            Value Added
          </span>

          {resolvedVaImage && !vaImgError && (
            <img
              src={resolvedVaImage}
              alt={`${productName} value added`}
              onError={() => setVaImgError(true)}
              style={{
                width: "100%",
                height: "84px",
                objectFit: "cover",
                borderRadius: "8px",
                marginBottom: "8px",
                border: "1px solid rgba(255, 253, 248, 0.25)",
              }}
            />
          )}

          <div style={{ fontSize: "12px", opacity: 0.9, marginBottom: "6px" }}>
            {valueAdded.aspects}
          </div>

          <ul
            style={{
              margin: 0,
              paddingLeft: "16px",
              fontSize: "12px",
              lineHeight: 1.4,
            }}
          >
            {valueAdded.highlights.map((item, idx) => (
              <li key={idx} style={{ marginBottom: "3px" }}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Card Footer: Title, Price & Add to Cart */}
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
          <h3
            style={{
              margin: 0,
              fontSize: "15px",
              fontWeight: 700,
              color: "#1c2b1d",
            }}
          >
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
        {hovered && resolvedVaImage && !vaImgError && (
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
      zIndex: 1,
    }}
  />
)}

        {children}
      </div>
    </div>
  );
}