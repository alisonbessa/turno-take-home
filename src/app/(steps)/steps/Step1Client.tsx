"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { AddressForm } from "@/ui/components/AddressForm";
import { ParcelForm } from "@/ui/components/ParcelForm";
import { type Address } from "@/domain/schemas/address";
import { type Parcel } from "@/domain/schemas/parcel";
import { type ShipmentSummary } from "@/domain/schemas/shipment";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function Step1Client() {
  const router = useRouter();
  
  const [from, setFrom] = useState<Address>({
    name: "",
    street1: "",
    street2: "",
    city: "",
    state: "CA",
    zip: "",
    phone: "",
  });
  
  const [to, setTo] = useState<Address>({
    name: "",
    street1: "",
    street2: "",
    city: "",
    state: "NY",
    zip: "",
    phone: "",
  });
  
  const [parcel, setParcel] = useState<Parcel>({
    weightOz: 15.9,
    lengthIn: 12,
    widthIn: 8,
    heightIn: 4,
  });
  
  const [pending, startTransition] = useTransition();

  const isFormValid = useMemo(() => {
    const fromValid = from.name?.trim() && 
                     from.street1?.trim() && 
                     from.city?.trim() && 
                     from.state && 
                     from.zip?.match(/^\d{5}$/);
    
    const toValid = to.name?.trim() && 
                   to.street1?.trim() && 
                   to.city?.trim() && 
                   to.state && 
                   to.zip?.match(/^\d{5}$/);
    
    const parcelValid = parcel.weightOz > 0 && 
                       parcel.lengthIn > 0 && 
                       parcel.widthIn > 0 && 
                       parcel.heightIn > 0;
    
    return fromValid && toValid && parcelValid;
  }, [from, to, parcel]);

  const handleSubmit = () => {
    if (!isFormValid) {
      toast.error("Please fill in all required fields");
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch("/api/create-shipment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ from, to, parcel }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          
          // Handle specific error cases
          if (response.status === 422) {
            throw new Error(errorData.message || "Address not deliverable. Please check the address and try again.");
          }
          
          if (response.status === 400) {
            throw new Error(errorData.message || "Invalid address or package information. Please check your inputs.");
          }
          
          throw new Error(errorData.message || "Failed to create shipment. Please try again.");
        }

        const summary: ShipmentSummary = await response.json();

        // Store rates in sessionStorage for Step 2
        sessionStorage.setItem(
          `rates:${summary.shipmentId}`, 
          JSON.stringify(summary.rates)
        );
        
        // Store shipment summary for potential use
        sessionStorage.setItem(
          `shipment:${summary.shipmentId}`, 
          JSON.stringify(summary)
        );

        toast.success(`Found ${summary.rates.length} USPS rate${summary.rates.length === 1 ? '' : 's'}`);
        
        // Navigate to rates selection
        router.push(`/rates?shipmentId=${encodeURIComponent(summary.shipmentId)}`);

      } catch (error) {
        console.error("Create shipment error:", error);
        
        let message = "Unable to get shipping rates. Please try again.";
        
        if (error instanceof Error) {
          if (error.message.includes("not deliverable")) {
            message = "Address not deliverable. Please check your addresses.";
          } else if (error.message.includes("Invalid")) {
            message = "Please check your address and package information.";
          } else if (error.message.includes("EasyPost error")) {
            message = "Shipping service temporarily unavailable. Please try again.";
          }
        }
        
        toast.error("Cannot get rates", {
          description: message,
          action: {
            label: "Try Again",
            onClick: () => handleSubmit(),
          },
        });
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Progress indicator */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
            1
          </div>
          <span className="font-medium">Addresses & Package</span>
        </div>
        <div className="flex-1 h-px bg-muted" />
        <div className="flex items-center space-x-2 text-muted-foreground">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-sm">
            2
          </div>
          <span>Select Rate</span>
        </div>
        <div className="flex-1 h-px bg-muted" />
        <div className="flex items-center space-x-2 text-muted-foreground">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-sm">
            3
          </div>
          <span>Print Label</span>
        </div>
      </div>

      {/* Address forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardContent className="pt-6">
            <AddressForm 
              prefix="from" 
              value={from} 
              onChange={setFrom}
              disabled={pending}
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <AddressForm 
              prefix="to" 
              value={to} 
              onChange={setTo}
              disabled={pending}
            />
          </CardContent>
        </Card>
      </div>

      {/* Package form */}
      <Card>
        <CardContent className="pt-6">
          <ParcelForm 
            value={parcel} 
            onChange={setParcel}
            disabled={pending}
          />
        </CardContent>
      </Card>

      {/* Submit button */}
      <div className="flex justify-center">
        <Button 
          onClick={handleSubmit} 
          disabled={pending || !isFormValid}
          size="lg"
          className="min-w-[200px]"
        >
          {pending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Getting Rates...
            </>
          ) : (
            "Get USPS Rates"
          )}
        </Button>
      </div>

      {/* Help text */}
      <div className="text-center text-sm text-muted-foreground space-y-1">
        <p>We'll find the best USPS shipping rates for your package.</p>
        <p>All addresses must be within the United States.</p>
      </div>
    </div>
  );
}