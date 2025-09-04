import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <main className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Loading...</h2>
            <p className="text-muted-foreground">
              Please wait while we prepare your shipping experience
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}