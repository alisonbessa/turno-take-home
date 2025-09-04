"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ParcelSchema, type Parcel } from "@/domain/schemas/parcel";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useEffect, useRef } from "react";

interface ParcelFormProps {
  value: Parcel;
  onChange: (next: Parcel) => void;
  disabled?: boolean;
  readOnly?: boolean;
}

export function ParcelForm({ 
  value, 
  onChange, 
  disabled = false, 
  readOnly = false 
}: ParcelFormProps) {
  const form = useForm({
    resolver: zodResolver(ParcelSchema),
    defaultValues: value,
    mode: "onBlur" as const,
  });

  const fieldRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    const currentValues = form.getValues();
    const hasChanged = JSON.stringify(currentValues) !== JSON.stringify(value);
    if (hasChanged) {
      form.reset(value);
    }
  }, [value]);

  useEffect(() => {
    const subscription = form.watch((formData) => {
      if (formData && typeof formData === 'object') {
        onChange(formData as Parcel);
      }
    });
    return () => subscription.unsubscribe();
  }, [onChange]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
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

  const handleWheel = (event: React.WheelEvent<HTMLInputElement>) => {
    event.currentTarget.blur();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Package Details</h3>
      
      <Form {...form}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormField
            control={form.control}
            name="weightOz"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Weight (oz) *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value?.toString() ?? ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    ref={(el) => { fieldRefs.current.weightOz = el; }}
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.weightOz}
                    onKeyDown={(e) => handleKeyDown(e, "lengthIn")}
                    onWheel={handleWheel}
                    placeholder="e.g., 15.9"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="lengthIn"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Length (in) *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value?.toString() ?? ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    ref={(el) => { fieldRefs.current.lengthIn = el; }}
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.lengthIn}
                    onKeyDown={(e) => handleKeyDown(e, "widthIn")}
                    onWheel={handleWheel}
                    placeholder="12"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="widthIn"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Width (in) *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value?.toString() ?? ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    ref={(el) => { fieldRefs.current.widthIn = el; }}
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.widthIn}
                    onKeyDown={(e) => handleKeyDown(e, "heightIn")}
                    onWheel={handleWheel}
                    placeholder="8"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="heightIn"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Height (in) *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value?.toString() ?? ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    ref={(el) => { fieldRefs.current.heightIn = el; }}
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.heightIn}
                    onKeyDown={(e) => handleKeyDown(e)}
                    onWheel={handleWheel}
                    placeholder="4"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="text-sm text-muted-foreground">
          <p>Enter package dimensions in inches and weight in ounces.</p>
          <p>Use the browser's number input controls or type values directly.</p>
        </div>
      </Form>
    </div>
  );
}