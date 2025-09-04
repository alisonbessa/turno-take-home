import { NextRequest, NextResponse } from "next/server";
import {
  CreateShipmentInput,
  CreateShipmentOutput,
} from "@/domain/schemas/usecases";
import { createShipmentAndListUSPSRates } from "@/infrastructure/api/easypost";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();

    const parsed = CreateShipmentInput.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "ValidationError",
          message: "Invalid input data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const summary = await createShipmentAndListUSPSRates(parsed.data);
    const output = CreateShipmentOutput.parse(summary);

    return NextResponse.json(output, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Create shipment error:", error);

    const message = error instanceof Error ? error.message : "Unknown error";

    if (
      message.includes("not deliverable") ||
      message.includes("verification failed")
    ) {
      return NextResponse.json(
        {
          error: "AddressUndeliverable",
          message: "Destination address not deliverable",
        },
        { status: 422 }
      );
    }

    return NextResponse.json(
      { error: "UpstreamError", message: `EasyPost error: ${message}` },
      { status: 502 }
    );
  }
}
