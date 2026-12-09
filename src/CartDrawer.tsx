import { useEffect, useState } from "react";
import { useCart, type CartItem } from "./CartContext";
import {
  calculateOrderFees,
  type ShippingRegion,
} from "./shippingFees";

type CartDrawerProps = {
  adminPath?: string;
  initialStep?: "cart" | "checkout";
  onNavigate?: (path: string) => void;
  onBrowseCatalogue?: () => void;
};

type DrawerStep = "cart" | "checkout" | "completed";

export default function CartDrawer({
  adminPath = "/admin",
  initialStep = "cart",
  onNavigate,
  onBrowseCatalogue,
}: CartDrawerProps) {
  const {
    cart,
    totalItems,
    totalPrice,
    isOpen,
    closeCart,
    changeQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [step, setStep] = useState<DrawerStep>(initialStep);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [shippingRegion, setShippingRegion] = useState<ShippingRegion>("domestic");
  const [includeCommercialFee, setIncludeCommercialFee] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "fpx" | "ewallet">("card");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [paidTotal, setPaidTotal] = useState(0);

  const feeBreakdown = calculateOrderFees({
    subtotal: totalPrice,
    shippingRegion,
    includeCommercialFee,
  });

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep);
      setCheckoutError("");
      setShippingRegion("domestic");
      setIncludeCommercialFee(false);
    }
  }, [isOpen, initialStep]);

  if (!isOpen) return null;

  function handleClose() {
    setStep("cart");
    closeCart();
  }

  function goToAdminPage() {
    setStep("cart");
    closeCart();
    if (onNavigate) {
      onNavigate(adminPath);
      return;
    }
    window.history.pushState({}, "", adminPath);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  function handleBrowse() {
    setStep("cart");
    closeCart();
    if (onBrowseCatalogue) {
      onBrowseCatalogue();
      return;
    }
    const catalogueEl = document.getElementById("catalogue") || document.getElementById("products");
    catalogueEl?.scrollIntoView({ behavior: "smooth" });
  }

  const groupedCartItems = cart.reduce<Record<string, CartItem[]>>((groups, item) => {
    const cat = item.category || "Botanical Products";
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(item);
    return groups;
  }, {});

  async function handlePayNow(e: React.FormEvent) {
    e.preventDefault();
    setCheckoutError("");

    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !customerEmail.trim() ||
      !deliveryAddress.trim()
    ) {
      setCheckoutError("Please fill in your name, phone number, email, and delivery address.");
      return;
    }

    if (cart.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    const amountToCharge = Number(feeBreakdown.total.toFixed(2));
    const intlShippingToSave = Number(feeBreakdown.internationalShippingFee.toFixed(2));
    const commercialFeeToSave = Number(feeBreakdown.commercialFee.toFixed(2));

    const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
    const supabaseUrl = env.VITE_SUPABASE_URL;
    const supabaseKey = env.VITE_SUPABASE_ANON_KEY ?? env.VITE_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      setSubmitting(false);
      setCheckoutError("Could not place order: Supabase configuration is missing.");
      return;
    }

    try {
      const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          customer_email: customerEmail.trim(),
          delivery_address: deliveryAddress.trim(),
          shipping_region: shippingRegion,
          international_shipping_fee: intlShippingToSave,
          commercial_fee: commercialFeeToSave,
          payment_method: paymentMethod,
          items: cart,
          total_amount: amountToCharge,
          status: "Pending",
        }),
      });

      if (!response.ok) {
        const details = await response.json().catch(() => null);
        throw new Error(details?.message ?? response.statusText ?? "Request failed");
      }
    } catch (error) {
      setSubmitting(false);
      setCheckoutError(
        "Could not place order: " + (error instanceof Error ? error.message : "Request failed")
      );
      return;
    }

    setSubmitting(false);
    setPaidTotal(amountToCharge);
    clearCart();
    setStep("completed");
  }

  function handleCheckout(event: React.MouseEvent<HTMLButtonElement>): void {
    event.preventDefault();
    event.stopPropagation();

    if (submitting) return;
    if (cart.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    setCheckoutError("");
    setStep("checkout");
  }

  function onOpenPolicy(arg0: string): void {
    const policyPaths: Record<string, string> = {
      terms: "/terms-and-conditions",
      returns: "/return-policy",
    };
    const path = policyPaths[arg0];
    if (!path) return;

    handleClose();
    if (onNavigate) {
      onNavigate(path);
      return;
    }
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  return (
    <div
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      style={styles.backdrop}
    >
      <aside role="dialog" aria-modal="true" style={styles.drawer}>
        {step === "completed" ? (
          <div style={styles.fullColumn}>
            <div style={styles.greenHeader}>
              <button
                type="button"
                onClick={handleClose}
                style={styles.circleIconBtn}
                aria-label="Close"
              >
                ←
              </button>
              <h2 style={styles.greenHeaderTitle}>Completed</h2>
              <div style={{ width: 34 }} />
            </div>
            <div style={styles.completedBody}>
              <div style={styles.checkCircle}>
                <span style={styles.checkMark}>✓</span>
              </div>
              <h3 style={styles.completedHeading}>Payment Completed Successfully</h3>
              <p style={styles.completedSub}>
                Your order of <strong>RM {paidTotal.toFixed(2)}</strong> has been placed.
              </p>

              <button type="button" onClick={goToAdminPage} style={styles.amberFullBtn}>
                VIEW ORDER IN ADMIN PAGE →
              </button>

              <button
                type="button"
                onClick={handleClose}
                style={{ ...styles.greenFullBtn, marginTop: "10px" }}
              >
                BACK TO STORE
              </button>
            </div>
          </div>
        ) : step === "checkout" ? (
          <form onSubmit={handlePayNow} style={styles.fullColumn}>
            <div style={styles.checkoutTopBar}>
              <button
                type="button"
                onClick={() => setStep("cart")}
                style={styles.outlineBackBtn}
                aria-label="Back to cart"
              >
                ←
              </button>
              <span style={styles.totalBillText}>
                Total Bill :{" "}
                <strong style={{ color: "#d9822b" }}>
                  RM {feeBreakdown.total.toFixed(2)}
                </strong>
              </span>
            </div>

            <div style={styles.scrollBody}>
              <div style={styles.routeCard}>
                <div style={styles.routeRow}>
                  <span style={styles.routeDot}>🏪</span>
                  <div>
                    <strong style={styles.routeTitle}>Piperine Botanical Store</strong>
                    <p style={styles.routeSub}>
                      {totalItems} {totalItems === 1 ? "Item" : "Items"} · Kuala Nerang, Kedah
                    </p>
                  </div>
                </div>

                <div style={styles.routeConnector} />
                <div style={styles.routeRow}>
                  <span style={styles.routeDot}>📍</span>
                  <div style={{ flex: 1 }}>
                    <strong style={styles.routeTitle}>Home Delivery Details</strong>
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                      style={styles.checkoutInput}
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number (e.g. +60 11-2742 6615)"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                      style={styles.checkoutInput}
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      required
                      style={styles.checkoutInput}
                    />
                    <input
                      type="text"
                      placeholder="Delivery Address (Street, Postcode, State)"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      required
                      style={styles.checkoutInput}
                    />
                  </div>
                </div>
              </div>

              <div style={styles.feeSection}>
                <h3 style={styles.sectionLabel}>Shipping &amp; Commercial Fees</h3>

                <label style={styles.fieldLabel} htmlFor="shipping-region-select">
                  Shipping Zone
                </label>
                <select
                  id="shipping-region-select"
                  value={shippingRegion}
                  onChange={(e) => setShippingRegion(e.target.value as ShippingRegion)}
                  style={styles.checkoutSelect}
                >
                  <option value="domestic">Malaysia / Domestic (RM 0.00)</option>
                  <option value="international">
                    International Shipping (+RM 25.00)
                  </option>
                </select>

                <label style={styles.checkboxRow}>
                  <input
                    type="checkbox"
                    checked={includeCommercialFee}
                    onChange={(e) => setIncludeCommercialFee(e.target.checked)}
                  />
                  <span>Add Commercial / B2B Handling Fee (+RM 5.00)</span>
                </label>

                <div style={styles.summaryBox}>
                  <div style={styles.summaryLine}>
                    <span>Items Subtotal</span>
                    <span>RM {feeBreakdown.subtotal.toFixed(2)}</span>
                  </div>
                  <div style={styles.summaryLine}>
                    <span>International Shipping Fee</span>
                    <span>RM {feeBreakdown.internationalShippingFee.toFixed(2)}</span>
                  </div>
                  <div style={styles.summaryLine}>
                    <span>Commercial Fee</span>
                    <span>RM {feeBreakdown.commercialFee.toFixed(2)}</span>
                  </div>
                  <div style={styles.summaryTotalLine}>
                    <span>Total Bill</span>
                    <strong style={{ color: "#2d5a27" }}>
                      RM {feeBreakdown.total.toFixed(2)}
                    </strong>
                  </div>
                </div>
              </div>

              <div style={styles.paymentSection}>
                <h3 style={styles.sectionLabel}>Payment Method</h3>
                {[
                  { id: "card", label: "Credit / Debit Card", badge: "VISA • MC" },
                  { id: "fpx", label: "Online Banking (FPX)", badge: "MYR" },
                  { id: "ewallet", label: "DuitNow QR / E-Wallet", badge: "QR" },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    onClick={() => setPaymentMethod(opt.id as "card" | "fpx" | "ewallet")}
                    style={{
                      ...styles.paymentOption,
                      borderColor: paymentMethod === opt.id ? "#2d5a27" : "#e5dccb",
                      backgroundColor: paymentMethod === opt.id ? "#f2f7f1" : "#ffffff",
                    }}
                  >
                    <span style={styles.radioOuter}>
                      {paymentMethod === opt.id && <span style={styles.radioInner} />}
                    </span>
                    <span style={{ flex: 1, fontWeight: 500, fontSize: "14px" }}>
                      {opt.label}
                    </span>
                    <span style={styles.payBadge}>{opt.badge}</span>
                  </label>
                ))}
              </div>

              {checkoutError && <p style={styles.errorBanner}>{checkoutError}</p>}

              <div style={{ marginTop: "12px", textAlign: "center" }}>
                <button type="button" onClick={goToAdminPage} style={styles.adminTextLink}>
                  Manage orders in Admin Page →
                </button>
              </div>
            </div>

            <div style={styles.bottomFooter}>
              <button type="submit" disabled={submitting} style={styles.greenFullBtn}>
                {submitting ? "PROCESSING..." : "PAY NOW"}
              </button>
            </div>
          </form>
        ) : (
          <div style={styles.fullColumn}>
            <div style={styles.greenHeader}>
              <button
                type="button"
                onClick={handleClose}
                style={styles.circleIconBtn}
                aria-label="Back"
              >
                ←
              </button>
              <h2 style={styles.greenHeaderTitle}>Shopping Cart</h2>
              <button
                type="button"
                onClick={handleClose}
                style={styles.circleIconBtn}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <div style={styles.scrollBody}>
              {cart.length === 0 ? (
                <div style={styles.emptyBox}>
                  <p style={{ fontWeight: 600, fontSize: "16px", marginBottom: "6px" }}>
                    Your shopping cart is empty.
                  </p>
                  <p style={{ fontSize: "13px", color: "#6d6252", marginBottom: "18px" }}>
                    Explore our black pepper botanicals and add items to begin.
                  </p>
                  <button type="button" onClick={handleBrowse} style={styles.greenFullBtn}>
                    Browse Catalogue
                  </button>
                </div>
              ) : (
                Object.entries(groupedCartItems).map(([category, items]) => (
                  <div key={category} style={{ marginBottom: "18px" }}>
                    <div style={styles.categoryHeader}>{category}</div>
                    {items.map((item) => (
                      <div key={item.id} style={styles.itemCard}>
                        <img
                          src={item.image || "/images/piperine-logo.png"}
                          alt={item.name}
                          style={styles.itemThumb}
                        />

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={styles.itemTopRow}>
                            <strong style={styles.itemName}>{item.name}</strong>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              style={styles.trashBtn}
                              title="Remove item"
                              aria-label={`Remove ${item.name}`}
                            >
                              🗑
                            </button>
                          </div>

                          {item.size && <div style={styles.itemSize}>{item.size}</div>}

                          <div style={styles.itemBottomRow}>
                            <span style={styles.itemPrice}>
                              RM {(item.price * item.quantity).toFixed(2)}
                            </span>

                            <div style={styles.stepper}>
                              <button
                                type="button"
                                onClick={() => changeQuantity(item.id, -1)}
                                style={styles.stepBtn}
                                aria-label="Decrease quantity"
                              >
                                −
                              </button>
                              <span style={styles.stepValue}>{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => changeQuantity(item.id, 1)}
                                style={styles.stepBtn}
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div style={styles.bottomFooter}>
                <div style={styles.dualPillBar}>
                  <div style={styles.dualPillLeft}>
                    <span style={{ fontSize: "12px", opacity: 0.9 }}>Total:</span>{" "}
                    <strong style={{ color: "#ffd54f", fontSize: "15px" }}>
                      RM {totalPrice.toFixed(2)}
                    </strong>
                  </div>

                  <div style={styles.centerBagBadge} title={`${totalItems} items in cart`}>
                    <span style={styles.centerBagInner}>
                      🛍 <small style={{ fontWeight: 700 }}>{totalItems}</small>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep("checkout")}
                    style={styles.dualPillRightBtn}
                  >
                    <div className="mb-3 rounded-xl bg-stone-200/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-stone-600">
                      <p>
                        ✓ <strong>14–30 day return window</strong> on unopened items.{" "}
                        By proceeding to checkout, you agree to Piperine&apos;s{" "}
                        <button
                          type="button"
                          onClick={() => onOpenPolicy("terms")}
                          className="underline font-medium text-[#1B3B2B] hover:opacity-75"
                        >
                          Terms &amp; Conditions
                        </button>{" "}
                        and{" "}
                        <button
                          type="button"
                          onClick={() => onOpenPolicy("returns")}
                          className="underline font-medium text-[#1B3B2B] hover:opacity-75"
                        >
                          Return Policy
                        </button>
                        .
                      </p>
                    </div>

                    <button
                      onClick={handleCheckout}
                      className="w-full py-3.5 rounded-full bg-[#1B3B2B] text-[#FAF7F2] font-medium tracking-wider uppercase text-xs hover:opacity-90 transition"
                    >
                      Proceed to Checkout
                    </button>
                    Place Order
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  backdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(18, 28, 16, 0.52)",
    zIndex: 99999,
    display: "flex",
    justifyContent: "flex-end",
  },
  drawer: {
    width: "100%",
    maxWidth: "420px",
    height: "100%",
    backgroundColor: "#f8f4ec",
    boxShadow: "-10px 0 30px rgba(0,0,0,0.18)",
    display: "flex",
    flexDirection: "column",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  fullColumn: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  greenHeader: {
    backgroundColor: "#2d5a27",
    color: "#ffffff",
    padding: "18px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greenHeaderTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 700,
    letterSpacing: "0.02em",
  },
  circleIconBtn: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    border: "none",
    backgroundColor: "#ffffff",
    color: "#2d5a27",
    fontWeight: 700,
    fontSize: "15px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollBody: {
    flex: 1,
    overflowY: "auto",
    padding: "16px 18px",
  },
  categoryHeader: {
    fontSize: "13px",
    fontWeight: 700,
    color: "#4a4236",
    backgroundColor: "#ece4d4",
    padding: "6px 12px",
    borderRadius: "8px",
    marginBottom: "10px",
  },
  itemCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "12px",
    marginBottom: "10px",
    border: "1px solid #e7decb",
    boxShadow: "0 3px 10px rgba(0,0,0,0.04)",
  },
  itemThumb: {
    width: "64px",
    height: "64px",
    borderRadius: "10px",
    objectFit: "cover",
    backgroundColor: "#f6f0e4",
    flexShrink: 0,
  },
  itemTopRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "8px",
  },
  itemName: {
    fontSize: "14px",
    fontWeight: 700,
    color: "#1f241d",
  },
  itemSize: {
    fontSize: "11.5px",
    color: "#7a7060",
    marginTop: "2px",
  },
  itemBottomRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "8px",
  },
  itemPrice: {
    fontSize: "13.5px",
    fontWeight: 700,
    color: "#d9822b",
  },
  trashBtn: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "15px",
    opacity: 0.65,
    padding: "2px 4px",
  },
  stepper: {
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    border: "1px solid #d5c9b4",
    borderRadius: "999px",
    padding: "2px 8px",
    backgroundColor: "#faf6ee",
  },
  stepBtn: {
    border: "none",
    background: "transparent",
    color: "#2d5a27",
    fontWeight: 700,
    fontSize: "16px",
    cursor: "pointer",
    padding: "0 4px",
  },
  stepValue: {
    fontSize: "13px",
    fontWeight: 700,
    minWidth: "16px",
    textAlign: "center",
    color: "#1f241d",
  },
  bottomFooter: {
    padding: "14px 18px 18px",
    backgroundColor: "#ffffff",
    borderTop: "1px solid #e7decb",
  },
  dualPillBar: {
    position: "relative",
    display: "flex",
    alignItems: "stretch",
    height: "52px",
    borderRadius: "14px",
    overflow: "visible",
    boxShadow: "0 8px 20px rgba(45, 90, 39, 0.22)",
  },
  dualPillLeft: {
    flex: 1,
    backgroundColor: "#2d5a27",
    color: "#ffffff",
    borderTopLeftRadius: "14px",
    borderBottomLeftRadius: "14px",
    display: "flex",
    alignItems: "center",
    paddingLeft: "16px",
    gap: "4px",
  },
  centerBagBadge: {
    position: "absolute",
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)",
    width: "54px",
    height: "54px",
    borderRadius: "50%",
    backgroundColor: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.16)",
    zIndex: 2,
  },
  centerBagInner: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    border: "2px solid #2d5a27",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    color: "#2d5a27",
  },
  dualPillRightBtn: {
    flex: 1,
    backgroundColor: "#e09126",
    color: "#ffffff",
    border: "none",
    borderTopRightRadius: "14px",
    borderBottomRightRadius: "14px",
    fontWeight: 700,
    fontSize: "14px",
    cursor: "pointer",
    paddingRight: "14px",
    textAlign: "right",
  },
  checkoutTopBar: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "16px 18px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e7decb",
  },
  outlineBackBtn: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    border: "1px solid #cbbda4",
    backgroundColor: "#ffffff",
    cursor: "pointer",
    fontWeight: 700,
  },
  totalBillText: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#1f241d",
  },
  routeCard: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "16px",
    border: "1px solid #e7decb",
    marginBottom: "16px",
  },
  routeRow: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
  },
  routeDot: {
    fontSize: "18px",
    marginTop: "2px",
  },
  routeTitle: {
    display: "block",
    fontSize: "14px",
    color: "#1f241d",
  },
  routeSub: {
    margin: "2px 0 0",
    fontSize: "12px",
    color: "#6d6252",
  },
  routeConnector: {
    width: "2px",
    height: "20px",
    borderLeft: "2px dashed #cbbda4",
    marginLeft: "9px",
    marginTop: "6px",
    marginBottom: "6px",
  },
  checkoutInput: {
    width: "100%",
    boxSizing: "border-box",
    marginTop: "8px",
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid #d5c7ae",
    backgroundColor: "#faf6ee",
    fontSize: "13px",
  },
  feeSection: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "16px",
    border: "1px solid #e7decb",
    marginBottom: "16px",
  },
  fieldLabel: {
    display: "block",
    fontSize: "12.5px",
    fontWeight: 600,
    color: "#4a4236",
    marginBottom: "6px",
  },
  checkoutSelect: {
    width: "100%",
    boxSizing: "border-box",
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid #d5c7ae",
    backgroundColor: "#faf6ee",
    fontSize: "13px",
    color: "#1f241d",
  },
  checkboxRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "12px",
    fontSize: "13px",
    fontWeight: 500,
    color: "#1f241d",
    cursor: "pointer",
  },
  summaryBox: {
    marginTop: "14px",
    paddingTop: "12px",
    borderTop: "1px dashed #e5dccb",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    fontSize: "13px",
    color: "#4a4236",
  },
  summaryLine: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryTotalLine: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "4px",
    paddingTop: "8px",
    borderTop: "1px solid #e5dccb",
    fontSize: "14px",
    color: "#1f241d",
  },
  paymentSection: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "16px",
    border: "1px solid #e7decb",
  },
  sectionLabel: {
    margin: "0 0 12px",
    fontSize: "14px",
    fontWeight: 700,
    color: "#1f241d",
  },
  paymentOption: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "11px 12px",
    borderRadius: "10px",
    border: "1.5px solid #e5dccb",
    marginBottom: "8px",
    cursor: "pointer",
  },
  radioOuter: {
    width: "16px",
    height: "16px",
    borderRadius: "50%",
    border: "2px solid #2d5a27",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#2d5a27",
  },
  payBadge: {
    fontSize: "11px",
    fontWeight: 700,
    color: "#2d5a27",
    backgroundColor: "#e6f0e4",
    padding: "3px 8px",
    borderRadius: "6px",
  },
  greenFullBtn: {
    width: "100%",
    padding: "14px",
    backgroundColor: "#2d5a27",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    fontWeight: 700,
    fontSize: "14px",
    letterSpacing: "0.04em",
    cursor: "pointer",
  },
  amberFullBtn: {
    width: "100%",
    padding: "14px",
    backgroundColor: "#d9822b",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    fontWeight: 700,
    fontSize: "14px",
    letterSpacing: "0.04em",
    cursor: "pointer",
  },
  adminTextLink: {
    background: "none",
    border: "none",
    color: "#2d5a27",
    fontWeight: 600,
    fontSize: "13px",
    textDecoration: "underline",
    cursor: "pointer",
  },
  completedBody: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "32px 24px",
    textAlign: "center",
  },
  checkCircle: {
    width: "86px",
    height: "86px",
    borderRadius: "50%",
    border: "3px solid #2d5a27",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "20px",
    backgroundColor: "#eef6ed",
  },
  checkMark: {
    fontSize: "40px",
    color: "#2d5a27",
    fontWeight: 700,
  },
  completedHeading: {
    margin: "0 0 8px",
    fontSize: "19px",
    color: "#1f241d",
  },
  completedSub: {
    margin: "0 0 24px",
    fontSize: "14px",
    color: "#5f5648",
  },
  emptyBox: {
    textAlign: "center",
    padding: "48px 20px",
  },
  errorBanner: {
    marginTop: "10px",
    padding: "10px",
    borderRadius: "8px",
    backgroundColor: "#fef2f2",
    color: "#b91c1c",
    fontSize: "12.5px",
  },
};