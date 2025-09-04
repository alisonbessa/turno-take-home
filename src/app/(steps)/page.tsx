import Step1Client from "./steps/Step1Client";

export default function HomePage() {
  return (
    <main className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-bold">USPS Shipping Label</h1>
        <p className="text-muted-foreground">
          Step 1 of 3 — Enter addresses and package details
        </p>
      </div>
      
      <Step1Client />
    </main>
  );
}