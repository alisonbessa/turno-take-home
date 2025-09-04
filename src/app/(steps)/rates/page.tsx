import Step2Client from "./Step2Client";

interface PageProps {
  searchParams: Promise<{ shipmentId?: string }>;
}

export default async function RatesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const shipmentId = params?.shipmentId || "";
  
  return (
    <main className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-bold">Select a USPS Rate</h1>
        <p className="text-muted-foreground">
          Step 2 of 3 — Choose your preferred shipping service
        </p>
      </div>
      
      <Step2Client shipmentId={shipmentId} />
    </main>
  );
}