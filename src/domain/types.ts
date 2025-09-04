export interface AddressInput {
  name: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  phone?: string;
}

export interface ParcelInput {
  weightOz: number;
  lengthIn: number;
  widthIn: number;
  heightIn: number;
}

export interface Rate {
  id: string;
  carrier: "USPS";
  service: string;
  amount: number;
  currency: "USD";
  deliveryDays?: number | null;
  estDeliveryDate?: string | null;
}

export interface ShipmentSummary {
  shipmentId: string;
  from: AddressInput;
  to: AddressInput;
  rates: Rate[];
}

export interface LabelPurchase {
  shipmentId: string;
  rateId: string;
  trackingCode: string;
  labelUrl: string;
  labelFormat: "PDF" | "PNG";
}