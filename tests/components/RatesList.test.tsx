import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RatesList } from "@/ui/components/RatesList";
import type { Rate } from "@/domain/schemas/shipment";

function sampleRates(): Rate[] {
  return [
    { id: "rate_1", carrier: "USPS", service: "GroundAdvantage", amount: 7.85, currency: "USD" },
    { id: "rate_2", carrier: "USPS", service: "Priority", amount: 10.75, currency: "USD" },
  ];
}

describe("<RatesList />", () => {
  it("renders rows and selects a rate", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<RatesList rates={sampleRates()} onSelect={onSelect} />);

    // Check if headers are rendered
    expect(screen.getByRole('columnheader', { name: /carrier/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /service/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /amount/i })).toBeInTheDocument();

    // Check if rate amounts are formatted correctly
    expect(screen.getByText(/\$7\.85/)).toBeInTheDocument();
    expect(screen.getByText(/\$10\.75/)).toBeInTheDocument();

    // Check if services are displayed
    expect(screen.getByText("GroundAdvantage")).toBeInTheDocument();
    expect(screen.getByText("Priority")).toBeInTheDocument();

    // Select the second rate using the Select button
    const selectButtons = screen.getAllByText("Select");
    expect(selectButtons).toHaveLength(2);
    
    await user.click(selectButtons[1]);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("rate_2");
  });

  it("selects a rate by clicking on the row", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<RatesList rates={sampleRates()} onSelect={onSelect} />);

    // Click on the first row (which has role="button")
    const firstRow = screen.getByRole("button", { name: /select groundadvantage rate for \$7\.85/i });
    await user.click(firstRow);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("rate_1");
  });

  it("renders empty state", () => {
    const { container } = render(<RatesList rates={[]} onSelect={() => {}} />);
    expect(container).toHaveTextContent(/No USPS rates/i);
  });

  it("renders loading state", () => {
    render(<RatesList rates={[]} onSelect={() => {}} loading={true} />);
    
    // Should render skeleton headers
    expect(screen.getByRole('columnheader', { name: /carrier/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /service/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /amount/i })).toBeInTheDocument();
  });

  it("formats delivery days correctly", () => {
    const ratesWithDelivery: Rate[] = [
      { id: "rate_1", carrier: "USPS", service: "GroundAdvantage", amount: 7.85, currency: "USD", deliveryDays: 1 },
      { id: "rate_2", carrier: "USPS", service: "Priority", amount: 10.75, currency: "USD", deliveryDays: 3 },
      { id: "rate_3", carrier: "USPS", service: "Express", amount: 15.50, currency: "USD", deliveryDays: null },
    ];

    render(<RatesList rates={ratesWithDelivery} onSelect={() => {}} />);

    expect(screen.getByText("1 day")).toBeInTheDocument();
    expect(screen.getByText("3 days")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument(); // null delivery days
  });

  it("handles keyboard interactions on rows", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<RatesList rates={sampleRates()} onSelect={onSelect} />);

    const firstRow = screen.getByRole("button", { name: /select groundadvantage rate for \$7\.85/i });
    
    // Press Enter key
    firstRow.focus();
    await user.keyboard("{Enter}");
    
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("rate_1");

    // Press Space key
    await user.keyboard(" ");
    
    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(onSelect).toHaveBeenLastCalledWith("rate_1");
  });
});