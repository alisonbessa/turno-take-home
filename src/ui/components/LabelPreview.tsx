"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Printer, ExternalLink, Copy, Check } from "lucide-react";
import Image from "next/image";

interface LabelPreviewProps {
  labelUrl: string;
  format: "PDF" | "PNG";
  trackingCode?: string;
}

export function LabelPreview({
  labelUrl,
  format,
  trackingCode,
}: LabelPreviewProps) {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    if (format === "PDF") {
      // For PDF, open in new window and trigger print
      const printWindow = window.open(labelUrl, "_blank");
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      } else {
        toast.error(
          "Failed to open print window. Please allow pop-ups and try again."
        );
      }
    } else {
      // For PNG, create a new window with just the image
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Shipping Label</title>
              <style>
                * {
                  margin: 0;
                  padding: 0;
                  box-sizing: border-box;
                }
                
                body { 
                  margin: 0; 
                  padding: 20px;
                  display: flex; 
                  justify-content: center; 
                  align-items: center; 
                  min-height: 100vh;
                  background: white;
                }
                
                .label-container {
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  width: 100%;
                  height: 100%;
                }
                
                img { 
                  max-width: 100%; 
                  max-height: 100vh;
                  height: auto; 
                  width: auto;
                  object-fit: contain;
                }
                
                @media print {
                  @page {
                    margin: 0.75in;
                    size: auto;
                  }
                  
                  body { 
                    margin: 0;
                    padding: 0;
                    width: 100%;
                    height: 100vh;
                    display: flex;
                    justify-content: flex-start;
                    align-items: flex-start;
                    padding-top: 1in;
                  }
                  
                  .label-container {
                    width: 100%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin-left: auto;
                    margin-right: auto;
                  }
                  
                  img { 
                    max-width: 80%;
                    max-height: 80%;
                    width: auto;
                    height: auto;
                    object-fit: contain;
                  }
                }
              </style>
            </head>
            <body>
              <div class="label-container">
                <img src="${labelUrl}" alt="Shipping Label" onload="setTimeout(() => { window.print(); setTimeout(() => window.close(), 1000); }, 500);" />
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
      } else {
        toast.error(
          "Failed to open print window. Please allow pop-ups and try again."
        );
      }
    }
  };

  const handleOpenInNewTab = () => {
    window.open(labelUrl, "_blank");
  };

  const handleCopyTracking = async () => {
    if (!trackingCode) return;

    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      toast.success("Tracking code copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy tracking code");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Shipping Label</h3>
          <p className="text-sm text-muted-foreground">
            Your {format} shipping label is ready
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleOpenInNewTab}>
            <ExternalLink className="mr-2 h-4 w-4" />
            Open in New Tab
          </Button>

          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print Label
          </Button>
        </div>
      </div>

      {trackingCode && (
        <div className="rounded-lg border bg-muted/50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Tracking Code</p>
              <code className="text-sm font-mono bg-background px-2 py-1 rounded border">
                {trackingCode}
              </code>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopyTracking}
              className="ml-2"
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-lg border bg-background">
        {format === "PDF" ? (
          <div className="relative">
            <iframe
              src={labelUrl}
              className="h-[80vh] w-full rounded-lg"
              aria-label="Shipping label preview"
              title="PDF Shipping Label"
            />
            {/* Fallback message in case iframe fails */}
            <div className="absolute inset-0 flex items-center justify-center bg-muted rounded-lg opacity-0 pointer-events-none">
              <div className="text-center space-y-2">
                <p className="text-muted-foreground">
                  PDF preview not available
                </p>
                <Button
                  variant="secondary"
                  onClick={handleOpenInNewTab}
                  className="pointer-events-auto"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open PDF in New Tab
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-4">
            <Image
              src={labelUrl}
              alt="Shipping label"
              width={600}
              height={800}
              className="mx-auto max-w-full h-auto rounded border"
              aria-label="Shipping label preview"
              unoptimized
            />
          </div>
        )}
      </div>

      <div className="text-sm text-muted-foreground space-y-1">
        <p>• Click "Print Label" to print only the shipping label</p>
        <p>• Save or screenshot this page for your records</p>
        <p>• The tracking code can be used to track your shipment</p>
      </div>
    </div>
  );
}
