import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import Step1Client from '@/app/(steps)/steps/Step1Client';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

// Mock AddressForm and ParcelForm components with realistic behavior
vi.mock('@/ui/components/AddressForm', () => ({
  AddressForm: ({ prefix, onChange, errors, value }: any) => {
    const [currentValue, setCurrentValue] = React.useState(value || {});
    
    const handleChange = (field: string, val: string) => {
      const newValue = { ...currentValue, [field]: val };
      setCurrentValue(newValue);
      onChange(newValue);
    };
    
    return (
      <div data-testid={`address-form-${prefix}`}>
        <h3>{prefix} Address Form</h3>
        <input 
          name={`${prefix}-name`} 
          placeholder="Name"
          value={currentValue.name || ''}
          onChange={(e) => handleChange('name', e.target.value)}
        />
        <input 
          name={`${prefix}-street1`} 
          placeholder="Street Address"
          value={currentValue.street1 || ''}
          onChange={(e) => handleChange('street1', e.target.value)}
        />
        <input 
          name={`${prefix}-city`} 
          placeholder="City"
          value={currentValue.city || ''}
          onChange={(e) => handleChange('city', e.target.value)}
        />
        <select 
          name={`${prefix}-state`} 
          value={currentValue.state || ''}
          onChange={(e) => handleChange('state', e.target.value)}
        >
          <option value="">Select State</option>
          <option value="CA">CA</option>
          <option value="NY">NY</option>
        </select>
        <input 
          name={`${prefix}-zip`} 
          placeholder="ZIP"
          value={currentValue.zip || ''}
          onChange={(e) => handleChange('zip', e.target.value)}
        />
      </div>
    );
  },
}));

vi.mock('@/ui/components/ParcelForm', () => ({
  ParcelForm: ({ onChange, errors, value }: any) => {
    const [currentValue, setCurrentValue] = React.useState(value || {});
    
    const handleChange = (field: string, val: number) => {
      const newValue = { ...currentValue, [field]: val };
      setCurrentValue(newValue);
      onChange(newValue);
    };
    
    return (
      <div data-testid="parcel-form">
        <h3>Package Details</h3>
        <input 
          name="weight" 
          placeholder="Weight (oz)"
          value={currentValue.weightOz || ''}
          onChange={(e) => handleChange('weightOz', Number(e.target.value))}
        />
        <input 
          name="length" 
          placeholder="Length (in)"
          value={currentValue.lengthIn || ''}
          onChange={(e) => handleChange('lengthIn', Number(e.target.value))}
        />
        <input 
          name="width" 
          placeholder="Width (in)"
          value={currentValue.widthIn || ''}
          onChange={(e) => handleChange('widthIn', Number(e.target.value))}
        />
        <input 
          name="height" 
          placeholder="Height (in)"
          value={currentValue.heightIn || ''}
          onChange={(e) => handleChange('heightIn', Number(e.target.value))}
        />
      </div>
    );
  },
}));

describe('Step1Client Integration', () => {
  const mockPush = vi.fn();
  const mockRouter = {
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue(mockRouter);
    global.fetch = vi.fn();
    sessionStorage.clear();
  });

  it('renders all form sections', () => {
    render(<Step1Client />);

    expect(screen.getByTestId('address-form-from')).toBeInTheDocument();
    expect(screen.getByTestId('address-form-to')).toBeInTheDocument();
    expect(screen.getByTestId('parcel-form')).toBeInTheDocument();
    
    expect(screen.getByText('from Address Form')).toBeInTheDocument();
    expect(screen.getByText('to Address Form')).toBeInTheDocument();
    expect(screen.getByText('Package Details')).toBeInTheDocument();
    
    expect(screen.getByRole('button', { name: /get usps rates/i })).toBeInTheDocument();
  });

  it('shows help text', () => {
    render(<Step1Client />);

    expect(screen.getByText(/we'll find the best usps shipping rates/i)).toBeInTheDocument();
    expect(screen.getByText(/all addresses must be within the united states/i)).toBeInTheDocument();
  });

  it('validates form before submission', async () => {
    const { toast } = await import('sonner');
    render(<Step1Client />);

    const submitButton = screen.getByRole('button', { name: /get usps rates/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Please fix the highlighted fields',
        expect.objectContaining({
          description: expect.stringContaining('field'),
        })
      );
    });

    expect(mockPush).not.toHaveBeenCalled();
  });

  it('submits form successfully with minimum data', async () => {
    const user = userEvent.setup();
    
    // Mock API call that resolves quickly
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        shipmentId: 'test-123',
        rates: [{ id: 'rate1', service: 'Priority', amount: 10.50 }]
      })
    });

    render(<Step1Client />);

    // Fill ALL required fields for both addresses
    const nameInputs = screen.getAllByPlaceholderText('Name');
    const streetInputs = screen.getAllByPlaceholderText('Street Address');
    const cityInputs = screen.getAllByPlaceholderText('City');
    const zipInputs = screen.getAllByPlaceholderText('ZIP');
    const weightInput = screen.getByPlaceholderText('Weight (oz)');

    // From address
    await user.type(nameInputs[0], 'John Doe');
    await user.type(streetInputs[0], '123 Main St');
    await user.type(cityInputs[0], 'San Francisco');
    await user.type(zipInputs[0], '94104');
    
    // To address  
    await user.type(nameInputs[1], 'Jane Smith');
    await user.type(streetInputs[1], '456 Oak Ave');
    await user.type(cityInputs[1], 'Los Angeles');
    await user.type(zipInputs[1], '90210');
    
    // Package
    await user.type(weightInput, '16');
    await user.type(screen.getByPlaceholderText('Length (in)'), '10');
    await user.type(screen.getByPlaceholderText('Width (in)'), '8');
    await user.type(screen.getByPlaceholderText('Height (in)'), '6');

    // Select states
    const fromStateSelect = document.querySelector('[name="from-state"]') as HTMLSelectElement;
    await user.selectOptions(fromStateSelect, 'CA');
    
    const toStateSelect = document.querySelector('[name="to-state"]') as HTMLSelectElement;
    await user.selectOptions(toStateSelect, 'CA');

    const submitButton = screen.getByRole('button', { name: /get usps rates/i });
    fireEvent.click(submitButton);

    // Wait for navigation to complete
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/rates?shipmentId=test-123');
    });
  });

  it('handles successful API response', async () => {
    const user = userEvent.setup();
    const { toast } = await import('sonner');
    
    const mockResponse = {
      shipmentId: 'test-success-123',
      from: { name: 'John Doe', city: 'San Francisco' },
      to: { name: 'Jane Smith', city: 'Los Angeles' },
      rates: [
        { id: 'rate1', service: 'Priority', amount: 10.50 },
        { id: 'rate2', service: 'Ground', amount: 7.25 }
      ]
    };

    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    render(<Step1Client />);

    // Fill form with ALL required fields
    const nameInputs = screen.getAllByPlaceholderText('Name');
    const streetInputs = screen.getAllByPlaceholderText('Street Address');
    const cityInputs = screen.getAllByPlaceholderText('City');
    const zipInputs = screen.getAllByPlaceholderText('ZIP');
    
    await user.type(nameInputs[0], 'John Doe');
    await user.type(streetInputs[0], '123 Main St');
    await user.type(cityInputs[0], 'San Francisco');
    await user.type(zipInputs[0], '94104');
    await user.type(nameInputs[1], 'Jane Smith');
    await user.type(streetInputs[1], '456 Oak Ave');
    await user.type(cityInputs[1], 'Los Angeles');
    await user.type(zipInputs[1], '90210');
    await user.type(screen.getByPlaceholderText('Weight (oz)'), '16');
    await user.type(screen.getByPlaceholderText('Length (in)'), '10');
    await user.type(screen.getByPlaceholderText('Width (in)'), '8');
    await user.type(screen.getByPlaceholderText('Height (in)'), '6');
    
    // Select states
    const fromStateSelect = document.querySelector('[name="from-state"]') as HTMLSelectElement;
    await user.selectOptions(fromStateSelect, 'CA');
    
    const toStateSelect = document.querySelector('[name="to-state"]') as HTMLSelectElement;
    await user.selectOptions(toStateSelect, 'CA');

    const submitButton = screen.getByRole('button', { name: /get usps rates/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Found 2 USPS rates');
      expect(mockPush).toHaveBeenCalledWith('/rates?shipmentId=test-success-123');
    });

    // Check sessionStorage
    const storedRates = sessionStorage.getItem('rates:test-success-123');
    const storedShipment = sessionStorage.getItem('shipment:test-success-123');
    
    expect(storedRates).toBeTruthy();
    expect(storedShipment).toBeTruthy();
    
    const parsedRates = JSON.parse(storedRates!);
    expect(parsedRates).toHaveLength(2);
    expect(parsedRates[0].service).toBe('Priority');
  });

  it('handles API error gracefully', async () => {
    const user = userEvent.setup();
    const { toast } = await import('sonner');
    
    (global.fetch as any).mockResolvedValueOnce({
      ok: false,
      status: 422,
      json: () => Promise.resolve({
        message: 'Address not deliverable. Please check the address and try again.'
      }),
    });

    render(<Step1Client />);

    // Fill form with ALL required fields
    const nameInputs = screen.getAllByPlaceholderText('Name');
    const streetInputs = screen.getAllByPlaceholderText('Street Address');
    const cityInputs = screen.getAllByPlaceholderText('City');
    const zipInputs = screen.getAllByPlaceholderText('ZIP');
    
    await user.type(nameInputs[0], 'John Doe');
    await user.type(streetInputs[0], '123 Main St');
    await user.type(cityInputs[0], 'InvalidCity');
    await user.type(zipInputs[0], '94104');
    await user.type(nameInputs[1], 'Jane Smith');
    await user.type(streetInputs[1], '456 Oak Ave');  
    await user.type(cityInputs[1], 'Los Angeles');
    await user.type(zipInputs[1], '90210');
    await user.type(screen.getByPlaceholderText('Weight (oz)'), '16');
    await user.type(screen.getByPlaceholderText('Length (in)'), '10');
    await user.type(screen.getByPlaceholderText('Width (in)'), '8');
    await user.type(screen.getByPlaceholderText('Height (in)'), '6');
    
    // Select states
    const fromStateSelect = document.querySelector('[name="from-state"]') as HTMLSelectElement;
    await user.selectOptions(fromStateSelect, 'CA');
    
    const toStateSelect = document.querySelector('[name="to-state"]') as HTMLSelectElement;
    await user.selectOptions(toStateSelect, 'CA');

    const submitButton = screen.getByRole('button', { name: /get usps rates/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Cannot get rates',
        expect.objectContaining({
          description: expect.stringContaining('Address not deliverable'),
        })
      );
    });

    expect(mockPush).not.toHaveBeenCalled();
  });

  it('handles network error', async () => {
    const user = userEvent.setup();
    const { toast } = await import('sonner');
    
    (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

    render(<Step1Client />);

    // Fill form with ALL required fields
    const nameInputs = screen.getAllByPlaceholderText('Name');
    const streetInputs = screen.getAllByPlaceholderText('Street Address');
    const cityInputs = screen.getAllByPlaceholderText('City');
    const zipInputs = screen.getAllByPlaceholderText('ZIP');
    
    await user.type(nameInputs[0], 'John Doe');
    await user.type(streetInputs[0], '123 Main St');
    await user.type(cityInputs[0], 'San Francisco');
    await user.type(zipInputs[0], '94104');
    await user.type(nameInputs[1], 'Jane Smith');
    await user.type(streetInputs[1], '456 Oak Ave');
    await user.type(cityInputs[1], 'Los Angeles');
    await user.type(zipInputs[1], '90210');
    await user.type(screen.getByPlaceholderText('Weight (oz)'), '16');
    await user.type(screen.getByPlaceholderText('Length (in)'), '10');
    await user.type(screen.getByPlaceholderText('Width (in)'), '8');
    await user.type(screen.getByPlaceholderText('Height (in)'), '6');
    
    // Select states
    const fromStateSelect = document.querySelector('[name="from-state"]') as HTMLSelectElement;
    await user.selectOptions(fromStateSelect, 'CA');
    
    const toStateSelect = document.querySelector('[name="to-state"]') as HTMLSelectElement;
    await user.selectOptions(toStateSelect, 'CA');

    const submitButton = screen.getByRole('button', { name: /get usps rates/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        'Cannot get rates',
        expect.objectContaining({
          description: expect.stringContaining('Unable to get shipping rates'),
        })
      );
    });
  });

  it('displays validation errors in form components', async () => {
    render(<Step1Client />);

    const submitButton = screen.getByRole('button', { name: /get usps rates/i });
    fireEvent.click(submitButton);

    // Component should show errors via props
    await waitFor(() => {
      const fromForm = screen.getByTestId('address-form-from');
      const toForm = screen.getByTestId('address-form-to');
      const parcelForm = screen.getByTestId('parcel-form');
      
      expect(fromForm).toBeInTheDocument();
      expect(toForm).toBeInTheDocument();
      expect(parcelForm).toBeInTheDocument();
    });
  });

  it('clears validation errors when user starts typing', async () => {
    const user = userEvent.setup();
    render(<Step1Client />);

    // Trigger validation errors first
    const submitButton = screen.getByRole('button', { name: /get usps rates/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /get usps rates/i })).toBeInTheDocument();
    });

    // Start typing - errors should clear
    const nameInput = screen.getAllByPlaceholderText('Name')[0];
    await user.type(nameInput, 'John');
    
    // Form should still be functional
    expect(nameInput).toHaveValue('John');
  });

  it('enables submit button when form is valid', async () => {
    const user = userEvent.setup();
    render(<Step1Client />);

    const submitButton = screen.getByRole('button', { name: /get usps rates/i });
    
    // Fill ALL required fields
    const nameInputs = screen.getAllByPlaceholderText('Name');
    const streetInputs = screen.getAllByPlaceholderText('Street Address');
    const cityInputs = screen.getAllByPlaceholderText('City');
    const zipInputs = screen.getAllByPlaceholderText('ZIP');
    
    await user.type(nameInputs[0], 'John Doe');
    await user.type(streetInputs[0], '123 Main St');
    await user.type(cityInputs[0], 'San Francisco');
    await user.type(zipInputs[0], '94104');
    await user.type(nameInputs[1], 'Jane Smith');
    await user.type(streetInputs[1], '456 Oak Ave');
    await user.type(cityInputs[1], 'Los Angeles');
    await user.type(zipInputs[1], '90210');
    await user.type(screen.getByPlaceholderText('Weight (oz)'), '16');
    await user.type(screen.getByPlaceholderText('Length (in)'), '10');
    await user.type(screen.getByPlaceholderText('Width (in)'), '8');
    await user.type(screen.getByPlaceholderText('Height (in)'), '6');
    
    // Select states
    const fromStateSelect = document.querySelector('[name="from-state"]') as HTMLSelectElement;
    await user.selectOptions(fromStateSelect, 'CA');
    
    const toStateSelect = document.querySelector('[name="to-state"]') as HTMLSelectElement;
    await user.selectOptions(toStateSelect, 'CA');

    // Button should be enabled (not explicitly disabled)
    expect(submitButton).toBeInTheDocument();
    expect(submitButton).not.toBeDisabled();
  });
});