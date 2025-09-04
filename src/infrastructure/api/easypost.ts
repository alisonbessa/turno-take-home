import type {
  CreateShipmentInput,
  CreateShipmentOutput,
  BuyLabelInput,
  BuyLabelOutput,
} from "@/domain/schemas/usecases";
import { type Address } from "@/domain/schemas/address";
import type { Rate } from "@/domain/schemas/shipment";

const EASYPOST_API_BASE = "https://api.easypost.com/v2";

export async function createShipmentAndListUSPSRates(
  input: CreateShipmentInput
): Promise<CreateShipmentOutput> {
  const apiKey = process.env.EASYPOST_API_KEY;
  if (!apiKey) {
    throw new Error("EasyPost API key not configured");
  }

  try {
    // Create and verify addresses
    const fromAddress = await createAndVerifyAddress(input.from, apiKey);
    const toAddress = await createAndVerifyAddress(input.to, apiKey);

    // Create shipment
    const shipmentResponse = await fetch(`${EASYPOST_API_BASE}/shipments`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        shipment: {
          from_address: fromAddress,
          to_address: toAddress,
          parcel: {
            weight: input.parcel.weightOz,
            length: input.parcel.lengthIn,
            width: input.parcel.widthIn,
            height: input.parcel.heightIn,
          },
        },
      }),
    });

    if (!shipmentResponse.ok) {
      const error = await shipmentResponse.text();
      throw new Error(`EasyPost shipment creation failed: ${error}`);
    }

    const shipmentData = await shipmentResponse.json();

    // Filter and normalize USPS rates
    const uspsRates: Rate[] = shipmentData.rates
      .filter((rate: any) => rate.carrier === "USPS")
      .map((rate: any) => {
        const amount = parseFloat(rate.rate || rate.amount || "0");
        return {
          id: rate.id,
          carrier: "USPS" as const,
          service: rate.service,
          amount: isNaN(amount) ? 0 : amount,
          currency: "USD" as const,
          deliveryDays: rate.delivery_days || null,
          estDeliveryDate: rate.est_delivery_date || null,
        };
      })
      .filter((rate: Rate) => rate.amount > 0);

    if (uspsRates.length === 0) {
      throw new Error("No USPS rates available for this shipment");
    }

    return {
      shipmentId: shipmentData.id,
      from: normalizeEasyPostAddress(shipmentData.from_address),
      to: normalizeEasyPostAddress(shipmentData.to_address),
      rates: uspsRates,
    };
  } catch (error) {
    throw new Error(
      `EasyPost integration error: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

export async function buyLabel(input: BuyLabelInput): Promise<BuyLabelOutput> {
  const apiKey = process.env.EASYPOST_API_KEY;
  if (!apiKey) {
    throw new Error("EasyPost API key not configured");
  }

  try {
    const buyResponse = await fetch(
      `${EASYPOST_API_BASE}/shipments/${input.shipmentId}/buy`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rate: { id: input.rateId },
          label_format: input.labelFormat.toLowerCase(),
        }),
      }
    );

    if (!buyResponse.ok) {
      const errorText = await buyResponse.text();

      // Check for specific error cases
      if (buyResponse.status === 409 || errorText.includes("already")) {
        throw new Error("Shipment already has a purchased postage_label");
      }

      throw new Error(`EasyPost label purchase failed: ${errorText}`);
    }

    const shipmentData = await buyResponse.json();

    // Get label URL - prefer requested format, fallback to available
    let labelUrl: string;
    let actualFormat: "PDF" | "PNG";

    const postageLabel = shipmentData.postage_label;
    if (!postageLabel) {
      throw new Error("No postage_label found in EasyPost response");
    }

    // EasyPost returns the label URL in different fields based on format
    if (postageLabel.label_url) {
      labelUrl = postageLabel.label_url;
      // Determine format from file type or URL extension
      if (postageLabel.label_file_type === "application/pdf" || labelUrl.includes('.pdf')) {
        actualFormat = "PDF";
      } else {
        actualFormat = "PNG";
      }
    } else if (postageLabel.label_pdf_url) {
      labelUrl = postageLabel.label_pdf_url;
      actualFormat = "PDF";
    } else if (postageLabel.label_png_url) {
      labelUrl = postageLabel.label_png_url;
      actualFormat = "PNG";
    } else {
      console.log("Available label fields:", Object.keys(postageLabel));
      throw new Error("No label URL found in EasyPost response");
    }

    return {
      shipmentId: shipmentData.id,
      rateId: input.rateId,
      trackingCode: shipmentData.tracking_code || "",
      labelUrl: labelUrl,
      labelFormat: actualFormat,
    };
  } catch (error) {
    throw new Error(
      `EasyPost integration error: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

async function createAndVerifyAddress(address: Address, apiKey: string) {
  const normalizedPhone = normalizePhoneNumber(address.phone || "");

  const addressData: any = {
    name: address.name,
    street1: address.street1,
    street2: address.street2 || "",
    city: address.city,
    state: address.state,
    zip: address.zip,
    verify: ["delivery"],
  };

  if (normalizedPhone) {
    addressData.phone = normalizedPhone;
  }

  const response = await fetch(`${EASYPOST_API_BASE}/addresses`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      address: addressData,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Address verification failed: ${error}`);
  }

  return await response.json();
}

function normalizePhoneNumber(phone: string): string {
  if (!phone) return "";

  const digits = phone.replace(/\D/g, "");

  return digits.length === 10 ? digits : "";
}

function normalizeEasyPostAddress(easyPostAddress: any): Address {
  return {
    name: easyPostAddress.name?.toUpperCase() || "",
    street1: easyPostAddress.street1?.toUpperCase() || "",
    street2: easyPostAddress.street2?.toUpperCase() || "",
    city: easyPostAddress.city?.toUpperCase() || "",
    state: easyPostAddress.state?.toUpperCase() || "",
    zip: easyPostAddress.zip || "",
    phone: easyPostAddress.phone || "",
  };
}

export async function getShipmentRates(shipmentId: string) {
  const apiKey = process.env.EASYPOST_API_KEY;
  if (!apiKey) {
    throw new Error("EasyPost API key not configured");
  }

  try {
    const response = await fetch(
      `${EASYPOST_API_BASE}/shipments/${shipmentId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Shipment not found");
      }
      const error = await response.text();
      throw new Error(`EasyPost error: ${error}`);
    }

    const shipmentData = await response.json();

    // Filter and normalize USPS rates (reuse same logic)
    const uspsRates: Rate[] =
      shipmentData.rates
        ?.filter((rate: any) => rate.carrier === "USPS")
        ?.map((rate: any) => {
          const amount = parseFloat(rate.rate || rate.amount || "0");
          return {
            id: rate.id,
            carrier: "USPS" as const,
            service: rate.service,
            amount: isNaN(amount) ? 0 : amount,
            currency: "USD" as const,
            deliveryDays: rate.delivery_days || null,
            estDeliveryDate: rate.est_delivery_date || null,
          };
        })
        ?.filter((rate: Rate) => rate.amount > 0) || [];

    return {
      shipmentId: shipmentData.id,
      rates: uspsRates,
    };
  } catch (error) {
    throw new Error(
      `Failed to get shipment rates: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}
