"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect } from "react";

export function NewShipmentButton() {
  const handleNewShipment = () => {
    // Clear all session storage data related to shipments
    const keys = Object.keys(sessionStorage);
    keys.forEach(key => {
      if (key.startsWith('rates:') || key.startsWith('label:')) {
        sessionStorage.removeItem(key);
      }
    });
  };

  return (
    <Button asChild>
      <Link href="/" onClick={handleNewShipment}>
        Create New Shipment
      </Link>
    </Button>
  );
}