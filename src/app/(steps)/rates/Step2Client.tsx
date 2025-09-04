"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { type Rate } from "@/domain/types";
import { RatesList } from "@/ui/components/RatesList";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

interface Step2ClientProps {
  shipmentId: string;
}

export default function Step2Client({ shipmentId }: Step2ClientProps) {
  const router = useRouter();
  const [rates, setRates] = useState<Rate[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [redirectingToLabel, setRedirectingToLabel] = useState(false);
  const [purchasing, startPurchasing] = useTransition();

  useEffect(() => {
    if (!shipmentId) {
      setLoading(false);
      return;
    }

    // Check if label was already purchased for this shipment
    const existingLabel = sessionStorage.getItem(`label:${shipmentId}`);
    if (existingLabel) {
      try {
        const labelData = JSON.parse(existingLabel);
        setRedirectingToLabel(true);
        toast.success("Label already purchased! Redirecting to print...");
        
        // Redirect to label preview
        const params = new URLSearchParams({
          shipmentId: shipmentId,
          url: labelData.labelUrl,
          format: labelData.labelFormat,
          tracking: labelData.trackingCode,
        });
        
        setTimeout(() => {
          router.push(`/label?${params.toString()}`);
        }, 1000);
        return;
      } catch (error) {
        console.error("Failed to parse cached label:", error);
        // Continue with normal flow if label data is corrupted
      }
    }

    // Try to load from sessionStorage first
    const cached = sessionStorage.getItem(`rates:${shipmentId}`);
    if (cached) {
      try {
        const parsedRates = JSON.parse(cached);
        setRates(parsedRates);
        setLoading(false);
        return;
      } catch (error) {
        console.error("Failed to parse cached rates:", error);
      }
    }

    // Fallback: try to reload from API
    fetch(`/api/shipment/${encodeURIComponent(shipmentId)}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Failed to load shipment");
        }
        const data = await response.json();
        setRates(data?.rates ?? []);
      })
      .catch((error) => {
        console.error("Failed to load rates:", error);
        toast.error("Cannot load rates", {
          description: "Please go back to Step 1 and try again.",
          action: {
            label: "Go to Step 1",
            onClick: () => router.push("/"),
          },
        });
        setRates([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [shipmentId, router]);

  const handleRateSelect = (rateId: string) => {
    startPurchasing(async () => {
      try {
        const response = await fetch("/api/buy-label", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            shipmentId,
            rateId,
            labelFormat: "PDF",
          }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));

          if (response.status === 409) {
            // Check if we have existing label data in sessionStorage
            const existingLabel = sessionStorage.getItem(`label:${shipmentId}`);
            if (existingLabel) {
              try {
                const labelData = JSON.parse(existingLabel);
                toast.success("Label already purchased! Redirecting to print...");
                
                // Redirect to existing label
                const params = new URLSearchParams({
                  shipmentId: shipmentId,
                  url: labelData.labelUrl,
                  format: labelData.labelFormat,
                  tracking: labelData.trackingCode,
                });
                
                setTimeout(() => {
                  router.push(`/label?${params.toString()}`);
                }, 1000);
                return;
              } catch (error) {
                console.error("Failed to parse existing label:", error);
              }
            }
            
            throw new Error(
              "This label has already been purchased. Please start over."
            );
          }

          throw new Error(errorData.message || "Failed to purchase label");
        }

        const data = await response.json();

        // Store label data for Step 3
        sessionStorage.setItem(`label:${shipmentId}`, JSON.stringify(data));

        toast.success("Label purchased successfully!");

        // Navigate to label preview
        const params = new URLSearchParams({
          shipmentId: shipmentId,
          url: data.labelUrl,
          format: data.labelFormat,
          tracking: data.trackingCode,
        });

        router.push(`/label?${params.toString()}`);
      } catch (error) {
        console.error("Purchase failed:", error);

        let message = "Unable to purchase label. Please try again.";

        if (error instanceof Error) {
          if (error.message.includes("already been purchased")) {
            message =
              "This label has already been purchased. Please start over.";
          } else if (error.message.includes("Failed to purchase")) {
            message = "Payment processing failed. Please try again.";
          }
        }

        toast.error("Purchase failed", {
          description: message,
          action: {
            label: "Try Again",
            onClick: () => handleRateSelect(rateId),
          },
        });
      }
    });
  };

  const ProgressIndicator = () => (
    <div className="flex items-center space-x-4 mb-8">
      <div className="flex items-center space-x-2 text-muted-foreground">
        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-sm">
          1
        </div>
        <span>Addresses & Package</span>
      </div>
      <div className="flex-1 h-px bg-muted" />
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
          2
        </div>
        <span className="font-medium">Select Rate</span>
      </div>
      <div className="flex-1 h-px bg-muted" />
      <div className="flex items-center space-x-2 text-muted-foreground">
        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-sm">
          3
        </div>
        <span>Print Label</span>
      </div>
    </div>
  );

  if (!shipmentId) {
    return (
      <div className="space-y-6">
        <ProgressIndicator />
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-destructive mb-4">
              Missing shipment ID. Please go back to Step 1.
            </p>
            <Button asChild variant="outline">
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Step 1
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading || redirectingToLabel) {
    return (
      <div className="space-y-6">
        <ProgressIndicator />
        <Card>
          <CardContent className="pt-6 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin mb-4" />
            <p>{redirectingToLabel ? "Label already purchased! Redirecting..." : "Loading available rates..."}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!rates || rates.length === 0) {
    return (
      <div className="space-y-6">
        <ProgressIndicator />
        <Card>
          <CardContent className="pt-6 text-center space-y-4">
            <p className="text-muted-foreground">
              No USPS rates available for this shipment.
            </p>
            <p className="text-sm text-muted-foreground">
              Try adjusting your package dimensions or addresses.
            </p>
            <Button asChild variant="outline">
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Step 1
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ProgressIndicator />

      <div className="flex items-center justify-between mb-4">
        <Button asChild variant="ghost">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Step 1
          </Link>
        </Button>
      </div>

      <RatesList
        rates={rates}
        onSelect={handleRateSelect}
        loading={purchasing}
      />
    </div>
  );
}
