import { NextRequest, NextResponse } from "next/server";
import { BuyLabelInput, BuyLabelOutput } from "@/domain/schemas/usecases";
import { buyLabel } from "@/infrastructure/api/easypost";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();

    const parsed = BuyLabelInput.safeParse(json);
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

    const result = await buyLabel(parsed.data);
    const output = BuyLabelOutput.parse(result);

    return NextResponse.json(output, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Buy label error:", error);

    const message = error instanceof Error ? error.message : "Unknown error";

    if (message.includes("already has a purchased postage_label")) {
      return NextResponse.json(
        {
          error: "AlreadyPurchased",
          message: "Shipment already has a purchased postage_label",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "UpstreamError", message: `EasyPost error: ${message}` },
      { status: 502 }
    );
  }
}
