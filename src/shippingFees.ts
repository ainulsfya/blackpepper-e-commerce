export type ShippingRegion = "domestic" | "international";

export type OrderFeeBreakdown = {
  subtotal: number;
  shippingRegion: ShippingRegion;
  internationalShippingFee: number;
  commercialFee: number;
  total: number;
};

// Adjust default amounts (in RM) as needed for your store
export const DEFAULT_INTERNATIONAL_SHIPPING_FEE = 25.0;
export const DEFAULT_COMMERCIAL_FEE = 5.0;

export function calculateOrderFees(params: {
  subtotal: number;
  shippingRegion: ShippingRegion;
  includeCommercialFee: boolean;
  internationalShippingRate?: number;
  commercialFeeRate?: number;
}): OrderFeeBreakdown {
  const subtotal = Number(params.subtotal || 0);
  const internationalShippingFee =
    params.shippingRegion === "international"
      ? Number(
          params.internationalShippingRate ?? DEFAULT_INTERNATIONAL_SHIPPING_FEE
        )
      : 0;

  const commercialFee = params.includeCommercialFee
    ? Number(params.commercialFeeRate ?? DEFAULT_COMMERCIAL_FEE)
    : 0;

  const total = subtotal + internationalShippingFee + commercialFee;

  return {
    subtotal,
    shippingRegion: params.shippingRegion,
    internationalShippingFee,
    commercialFee,
    total,
  };
}