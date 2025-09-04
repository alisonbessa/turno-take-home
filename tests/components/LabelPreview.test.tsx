import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LabelPreview } from '@/ui/components/LabelPreview';

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

// Mock Next.js Image component
vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }: any) => (
    <img src={src} alt={alt} {...props} data-testid="next-image" />
  ),
}));

describe('LabelPreview Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.open = vi.fn();
  });

  it('renders PDF label preview correctly', () => {
    render(
      <LabelPreview
        labelUrl="https://example.com/label.pdf"
        format="PDF"
        trackingCode="TRACK123456789"
      />
    );

    expect(screen.getByText('Shipping Label')).toBeInTheDocument();
    expect(screen.getByText('Your PDF shipping label is ready')).toBeInTheDocument();
    
    // Check action buttons
    expect(screen.getByRole('button', { name: /open in new tab/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /print label/i })).toBeInTheDocument();
    
    // Check tracking code section
    expect(screen.getByText('Tracking Code')).toBeInTheDocument();
    expect(screen.getByText('TRACK123456789')).toBeInTheDocument();
  });

  it('renders PNG label preview correctly', () => {
    render(
      <LabelPreview
        labelUrl="https://example.com/label.png"
        format="PNG"
        trackingCode="TRACK987654321"
      />
    );

    expect(screen.getByText('Your PNG shipping label is ready')).toBeInTheDocument();
    
    // Check PNG image is displayed instead of iframe
    const image = screen.getByTestId('next-image');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/label.png');
    expect(image).toHaveAttribute('alt', 'Shipping label');
    
    // Should not have PDF iframe
    expect(screen.queryByTitle('PDF Shipping Label')).not.toBeInTheDocument();
  });

  it('renders without tracking code', () => {
    render(
      <LabelPreview
        labelUrl="https://example.com/label.pdf"
        format="PDF"
      />
    );

    expect(screen.getByText('Shipping Label')).toBeInTheDocument();
    
    // Should not show tracking code section
    expect(screen.queryByText('Tracking Code')).not.toBeInTheDocument();
  });

  it('opens label in new tab when button is clicked', () => {
    render(
      <LabelPreview
        labelUrl="https://example.com/test-label.pdf"
        format="PDF"
        trackingCode="TEST123"
      />
    );

    const openTabButton = screen.getByRole('button', { name: /open in new tab/i });
    fireEvent.click(openTabButton);

    expect(global.open).toHaveBeenCalledWith('https://example.com/test-label.pdf', '_blank');
  });

  it('handles print functionality for PDF', () => {
    const mockPrintWindow = {
      onload: null as any,
      print: vi.fn(),
    };
    (global.open as any).mockReturnValue(mockPrintWindow);

    render(
      <LabelPreview
        labelUrl="https://example.com/print-test.pdf"
        format="PDF"
        trackingCode="PRINT123"
      />
    );

    const printButton = screen.getByRole('button', { name: /print label/i });
    fireEvent.click(printButton);

    expect(global.open).toHaveBeenCalledWith('https://example.com/print-test.pdf', '_blank');
  });

  it('handles print functionality for PNG', () => {
    const mockPrintWindow = {
      document: {
        write: vi.fn(),
        close: vi.fn(),
      },
    };
    (global.open as any).mockReturnValue(mockPrintWindow);

    render(
      <LabelPreview
        labelUrl="https://example.com/print-test.png"
        format="PNG"
        trackingCode="PRINT456"
      />
    );

    const printButton = screen.getByRole('button', { name: /print label/i });
    fireEvent.click(printButton);

    expect(global.open).toHaveBeenCalledWith('', '_blank');
    expect(mockPrintWindow.document.write).toHaveBeenCalled();
    expect(mockPrintWindow.document.close).toHaveBeenCalled();
  });

  it('handles print window blocked', async () => {
    const { toast } = await import('sonner');
    (global.open as any).mockReturnValue(null); // Simulate blocked popup

    render(
      <LabelPreview
        labelUrl="https://example.com/blocked.pdf"
        format="PDF"
        trackingCode="BLOCKED123"
      />
    );

    const printButton = screen.getByRole('button', { name: /print label/i });
    fireEvent.click(printButton);

    expect(toast.error).toHaveBeenCalledWith(
      'Failed to open print window. Please allow pop-ups and try again.'
    );
  });

  it('displays help text for users', () => {
    render(
      <LabelPreview
        labelUrl="https://example.com/help.pdf"
        format="PDF"
        trackingCode="HELP123"
      />
    );

    expect(screen.getByText(/click "print label" to print only the shipping label/i)).toBeInTheDocument();
    expect(screen.getByText(/save or screenshot this page for your records/i)).toBeInTheDocument();
    expect(screen.getByText(/the tracking code can be used to track your shipment/i)).toBeInTheDocument();
  });

  it('shows appropriate content for different formats', () => {
    const { rerender } = render(
      <LabelPreview
        labelUrl="https://example.com/format-test.pdf"
        format="PDF"
        trackingCode="FORMAT123"
      />
    );

    expect(screen.getByText('Your PDF shipping label is ready')).toBeInTheDocument();

    rerender(
      <LabelPreview
        labelUrl="https://example.com/format-test.png"
        format="PNG"
        trackingCode="FORMAT456"
      />
    );

    expect(screen.getByText('Your PNG shipping label is ready')).toBeInTheDocument();
    expect(screen.getByTestId('next-image')).toBeInTheDocument();
  });

  it('provides accessible label preview', () => {
    render(
      <LabelPreview
        labelUrl="https://example.com/accessible.pdf"
        format="PDF"
        trackingCode="ACCESS123"
      />
    );

    const iframe = screen.getByTitle('PDF Shipping Label');
    expect(iframe).toHaveAttribute('aria-label', 'Shipping label preview');
  });

  it('handles different label URLs correctly', () => {
    const { rerender } = render(
      <LabelPreview
        labelUrl="https://shippo.com/label123.pdf"
        format="PDF"
        trackingCode="TEST123"
      />
    );

    const iframe = screen.getByTitle('PDF Shipping Label');
    expect(iframe).toHaveAttribute('src', 'https://shippo.com/label123.pdf');

    // Test PNG URL
    rerender(
      <LabelPreview
        labelUrl="https://cdn.example.com/shipping/label456.png"
        format="PNG"
        trackingCode="TEST456"
      />
    );

    const image = screen.getByTestId('next-image');
    expect(image).toHaveAttribute('src', 'https://cdn.example.com/shipping/label456.png');
  });
});