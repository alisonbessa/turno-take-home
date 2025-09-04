import { NextRequest, NextResponse } from "next/server";
import { getShipmentRates } from "@/infrastructure/api/easypost";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: shipmentId } = await params;
    
    if (!shipmentId) {
      return NextResponse.json(
        { error: "ValidationError", message: "Shipment ID is required" },
        { status: 400 }
      );
    }

    const result = await getShipmentRates(shipmentId);

    return NextResponse.json(
      result,
      { 
        headers: { "Cache-Control": "no-store" } 
      }
    );

  } catch (error) {
    console.error("Get shipment error:", error);
    
    if (error instanceof Error) {
      if (error.message.includes("not found")) {
        return NextResponse.json(
          { error: "NotFound", message: "Shipment not found" },
          { status: 404 }
        );
      }
      
      if (error.message.includes("EasyPost")) {
        return NextResponse.json(
          { error: "UpstreamError", message: error.message },
          { status: 502 }
        );
      }
    }
    
    return NextResponse.json(
      { 
        error: "UpstreamError", 
        message: `Failed to fetch shipment: ${error instanceof Error ? error.message : 'Unknown error'}` 
      },
      { status: 502 }
    );
  }
}