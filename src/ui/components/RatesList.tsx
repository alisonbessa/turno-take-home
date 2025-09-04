"use client";

import React from "react";
import { type Rate } from "@/domain/schemas/shipment";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface RatesListProps {
  rates: Rate[];
  onSelect: (rateId: string) => void;
  loading?: boolean;
}

export function RatesList({ rates, onSelect, loading = false }: RatesListProps) {
  const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDeliveryDays = (days?: number | null): string => {
    if (!days) return "—";
    return days === 1 ? "1 day" : `${days} days`;
  };

  const handleRowClick = (rateId: string) => {
    onSelect(rateId);
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTableRowElement>,
    rateId: string
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(rateId);
    }
  };

  if (loading) {
    return <RatesListSkeleton />;
  }

  if (rates.length === 0) {
    return (
      <div className="rounded-md border">
        <div className="p-8 text-center">
          <p className="text-muted-foreground">No USPS rates available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Available Rates</h3>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Carrier</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>ETA</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rates.map((rate) => (
              <TableRow
                key={rate.id}
                className="cursor-pointer hover:bg-muted/50"
                tabIndex={0}
                onClick={() => handleRowClick(rate.id)}
                onKeyDown={(e) => handleKeyDown(e, rate.id)}
                role="button"
                aria-label={`Select ${rate.service} rate for ${formatAmount(rate.amount)}`}
              >
                <TableCell className="font-medium">{rate.carrier}</TableCell>
                <TableCell>{rate.service}</TableCell>
                <TableCell className="font-mono">
                  {formatAmount(rate.amount)}
                </TableCell>
                <TableCell>{formatDeliveryDays(rate.deliveryDays)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(rate.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.stopPropagation();
                      }
                    }}
                  >
                    Select
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="text-sm text-muted-foreground">
        <p>Click on a row or use the Select button to choose a shipping rate.</p>
        <p>All rates are for USPS domestic shipping within the United States.</p>
      </div>
    </div>
  );
}

function RatesListSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-32" />
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Carrier</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>ETA</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 4 }).map((_, index) => (
              <TableRow key={index}>
                <TableCell>
                  <Skeleton className="h-4 w-12" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-16" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-12" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="h-8 w-16 ml-auto" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}