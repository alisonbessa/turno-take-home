import { LabelPreview } from "@/ui/components/LabelPreview";
import { NewShipmentButton } from "./NewShipmentButton";

interface PageProps {
  searchParams: Promise<{
    url?: string;
    format?: "PDF" | "PNG";
    tracking?: string;
    shipmentId?: string;
  }>;
}

export default async function LabelPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { url, format = "PDF", tracking } = params;

  // Progress indicator
  const ProgressIndicator = () => (
    <div className="flex items-center space-x-4 mb-8">
      <div className="flex items-center space-x-2 text-muted-foreground">
        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-sm">
          1
        </div>
        <span>Addresses & Package</span>
      </div>
      <div className="flex-1 h-px bg-muted" />
      <div className="flex items-center space-x-2 text-muted-foreground">
        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-sm">
          2
        </div>
        <span>Select Rate</span>
      </div>
      <div className="flex-1 h-px bg-muted" />
      <div className="flex items-center space-x-2">
        <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
          3
        </div>
        <span className="font-medium">Print Label</span>
      </div>
    </div>
  );

  if (!url) {
    return (
      <main className="container mx-auto py-8 px-4 max-w-4xl">
        <div className="space-y-2 mb-8">
          <h1 className="text-3xl font-bold">Print Label</h1>
          <p className="text-muted-foreground">
            Step 3 of 3 — Print your shipping label
          </p>
        </div>
        
        <ProgressIndicator />
        
        <div className="text-center space-y-4">
          <p className="text-destructive">
            Missing label URL. Please go back and purchase a label.
          </p>
          <div className="flex justify-center">
            <NewShipmentButton />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-bold">Print Label</h1>
        <p className="text-muted-foreground">
          Step 3 of 3 — Print your shipping label
        </p>
      </div>
      
      <ProgressIndicator />
      
      <div className="flex items-center justify-between mb-6">
        <NewShipmentButton />
        
        {tracking && (
          <div className="text-sm">
            <span className="text-muted-foreground">Tracking: </span>
            <code className="bg-muted px-2 py-1 rounded text-sm font-mono">
              {tracking}
            </code>
          </div>
        )}
      </div>

      <LabelPreview labelUrl={url} format={format} trackingCode={tracking} />
      
      <p className="text-sm text-muted-foreground mt-6 text-center">
        💡 Use your browser's print dialog to select the printer and scale
      </p>
    </main>
  );
}