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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useRef, useState } from "react";

interface ParcelFormProps {
  value: Parcel;
  onChange: (next: Parcel) => void;
  disabled?: boolean;
  readOnly?: boolean;
  errors?: Record<string, string>;
}

export function ParcelForm({
  value,
  onChange,
  disabled = false,
  readOnly = false,
  errors = {},
}: ParcelFormProps) {
  const [weightUnit, setWeightUnit] = useState<"oz" | "lb">("oz");
  const [displayWeight, setDisplayWeight] = useState<string>("");

  const form = useForm({
    resolver: zodResolver(ParcelSchema),
    defaultValues: value,
    mode: "onBlur" as const,
  });

  const fieldRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const ozToLb = (oz: number) => oz / 16;
  const lbToOz = (lb: number) => lb * 16;

  useEffect(() => {
    if (value.weightOz > 0) {
      if (weightUnit === "oz") {
        setDisplayWeight(value.weightOz.toString());
      } else {
        setDisplayWeight(ozToLb(value.weightOz).toFixed(2));
      }
    } else {
      setDisplayWeight("");
    }
  }, [value.weightOz, weightUnit]);

  useEffect(() => {
    const currentValues = form.getValues();
    const hasChanged = JSON.stringify(currentValues) !== JSON.stringify(value);
    if (hasChanged) {
      form.reset(value);
    }
  }, [value]);

  useEffect(() => {
    const subscription = form.watch((formData) => {
      if (formData && typeof formData === "object") {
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

  const handleWeightChange = (weightStr: string) => {
    setDisplayWeight(weightStr);
    const weight = parseFloat(weightStr) || 0;

    const weightOz = weightUnit === "oz" ? weight : lbToOz(weight);
    form.setValue("weightOz", weightOz);
  };

  const handleUnitChange = (newUnit: "oz" | "lb") => {
    const currentWeight = parseFloat(displayWeight) || 0;

    if (currentWeight > 0) {
      let newWeight: number;
      if (weightUnit === "oz" && newUnit === "lb") {
        newWeight = ozToLb(currentWeight);
      } else if (weightUnit === "lb" && newUnit === "oz") {
        newWeight = lbToOz(currentWeight);
      } else {
        newWeight = currentWeight;
      }
      setDisplayWeight(newWeight.toFixed(2));
    }

    setWeightUnit(newUnit);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Package Details</h3>

      <Form {...form}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormItem>
            <FormLabel>Weight *</FormLabel>
            <div className="flex gap-2">
              <FormControl>
                <Input
                  value={displayWeight}
                  onChange={(e) => handleWeightChange(e.target.value)}
                  ref={(el) => {
                    fieldRefs.current.weightOz = el;
                  }}
                  type="number"
                  inputMode="decimal"
                  step={weightUnit === "oz" ? "0.1" : "0.01"}
                  min="0"
                  disabled={disabled || readOnly}
                  onKeyDown={(e) => handleKeyDown(e, "lengthIn")}
                  onWheel={handleWheel}
                  placeholder={weightUnit === "oz" ? "15.9" : "0.99"}
                  className={`flex-1 ${errors.weightOz ? "border-destructive focus:border-destructive" : ""}`}
                />
              </FormControl>
              <Select
                value={weightUnit}
                onValueChange={(value: "oz" | "lb") => handleUnitChange(value)}
                disabled={disabled || readOnly}
              >
                <SelectTrigger className="w-16">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="oz">oz</SelectItem>
                  <SelectItem value="lb">lb</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.formState.errors.weightOz && (
              <p className="text-sm font-medium text-destructive">
                {form.formState.errors.weightOz.message}
              </p>
            )}
            {errors.weightOz && (
              <p className="text-sm font-medium text-destructive">{errors.weightOz}</p>
            )}
          </FormItem>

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
                    ref={(el) => {
                      fieldRefs.current.lengthIn = el;
                    }}
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.lengthIn || !!errors.lengthIn}
                    onKeyDown={(e) => handleKeyDown(e, "widthIn")}
                    onWheel={handleWheel}
                    placeholder="e.g., 12"
                    className={errors.lengthIn ? "border-destructive focus:border-destructive" : ""}
                  />
                </FormControl>
                <FormMessage />
                {errors.lengthIn && (
                  <p className="text-sm font-medium text-destructive">{errors.lengthIn}</p>
                )}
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
                    ref={(el) => {
                      fieldRefs.current.widthIn = el;
                    }}
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.widthIn || !!errors.widthIn}
                    onKeyDown={(e) => handleKeyDown(e, "heightIn")}
                    onWheel={handleWheel}
                    placeholder="e.g., 8"
                    className={errors.widthIn ? "border-destructive focus:border-destructive" : ""}
                  />
                </FormControl>
                <FormMessage />
                {errors.widthIn && (
                  <p className="text-sm font-medium text-destructive">{errors.widthIn}</p>
                )}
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
                    ref={(el) => {
                      fieldRefs.current.heightIn = el;
                    }}
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    disabled={disabled || readOnly}
                    aria-invalid={!!form.formState.errors.heightIn || !!errors.heightIn}
                    onKeyDown={(e) => handleKeyDown(e)}
                    onWheel={handleWheel}
                    placeholder="e.g., 4"
                    className={errors.heightIn ? "border-destructive focus:border-destructive" : ""}
                  />
                </FormControl>
                <FormMessage />
                {errors.heightIn && (
                  <p className="text-sm font-medium text-destructive">{errors.heightIn}</p>
                )}
              </FormItem>
            )}
          />
        </div>

        <div className="text-sm text-muted-foreground">
          <p>
            Enter package dimensions in inches and weight in{" "}
            {weightUnit === "oz" ? "ounces" : "pounds"}.
          </p>
          <p>
            Weight is automatically converted to ounces for shipping
            calculations.
          </p>
        </div>
      </Form>
    </div>
  );
}
