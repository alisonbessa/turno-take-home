"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AddressSchema, StateCode, type Address } from "@/domain/schemas/address";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useRef } from "react";

const US_STATES = StateCode.options.map((code) => ({
  value: code,
  label: `${code} - ${getStateName(code)}`,
}));

interface AddressFormProps {
  prefix: "from" | "to";
  value: Address;
  onChange: (next: Address) => void;
  disabled?: boolean;
  readOnly?: boolean;
}

export function AddressForm({ 
  prefix, 
  value, 
  onChange, 
  disabled = false, 
  readOnly = false 
}: AddressFormProps) {
  const form = useForm({
    resolver: zodResolver(AddressSchema),
    defaultValues: value,
    mode: "onBlur" as const,
  });

  const fieldRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Sync external value changes to form
  useEffect(() => {
    form.reset(value);
  }, [value, form]);

  // Watch form changes and notify parent
  useEffect(() => {
    const subscription = form.watch((formData) => {
      if (form.formState.isValid && formData) {
        onChange(formData as Address);
      }
    });
    return () => subscription.unsubscribe();
  }, [form, onChange]);

  const handleKeyDown = (
    event: React.KeyboardEvent,
    nextField?: string
  ) => {
    if (event.key === "Enter" && nextField && !readOnly && !disabled) {
      event.preventDefault();
      const nextInput = fieldRefs.current[nextField];
      if (nextInput) {
        nextInput.focus();
      }
    }
  };

  const capitalize = (text: string) => 
    text.charAt(0).toUpperCase() + text.toLowerCase().slice(1);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">
        {capitalize(prefix)} Address
      </h3>
      
      <Form {...form}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>{capitalize(prefix)} Name *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    ref={(el) => { fieldRefs.current.name = el; }}
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.name}
                    onKeyDown={(e) => handleKeyDown(e, "street1")}
                    placeholder="Full name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="street1"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Street Address *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    ref={(el) => { fieldRefs.current.street1 = el; }}
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.street1}
                    onKeyDown={(e) => handleKeyDown(e, "street2")}
                    placeholder="123 Main Street"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="street2"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>Street Address 2</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    ref={(el) => { fieldRefs.current.street2 = el; }}
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.street2}
                    onKeyDown={(e) => handleKeyDown(e, "city")}
                    placeholder="Apt, suite, etc. (optional)"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>City *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    ref={(el) => { fieldRefs.current.city = el; }}
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.city}
                    onKeyDown={(e) => handleKeyDown(e, "zip")}
                    placeholder="San Francisco"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="state"
            render={({ field }) => (
              <FormItem>
                <FormLabel>State *</FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  value={field.value}
                  disabled={disabled || readOnly}
                >
                  <FormControl>
                    <SelectTrigger aria-invalid={!!form.formState.errors.state}>
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {US_STATES.map((state) => (
                      <SelectItem key={state.value} value={state.value}>
                        {state.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="zip"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{capitalize(prefix)} ZIP *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    ref={(el) => { fieldRefs.current.zip = el; }}
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.zip}
                    onKeyDown={(e) => handleKeyDown(e, "phone")}
                    placeholder="12345"
                    maxLength={5}
                    pattern="[0-9]{5}"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    ref={(el) => { fieldRefs.current.phone = el; }}
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.phone}
                    placeholder="(555) 123-4567"
                    type="tel"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </Form>
    </div>
  );
}

function getStateName(code: string): string {
  const stateNames: Record<string, string> = {
    AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
    CO: "Colorado", CT: "Connecticut", DE: "Delaware", FL: "Florida", GA: "Georgia",
    HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa",
    KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
    MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri",
    MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey",
    NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio",
    OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
    SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont",
    VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
    DC: "District of Columbia"
  };
  return stateNames[code] || code;
}