"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Actor } from "@/lib/store";
import { store } from "@/lib/store";
import type { Booking } from "@/lib/types";
import {
  paymentSchema,
  type PaymentInput,
  type PaymentInputValues,
} from "@/lib/validation";
import { todayISO } from "@/lib/format";

const fieldClass = "h-10 bg-white";

export function RecordPaymentDialog({
  open,
  onOpenChange,
  booking,
  actor,
  suggestedAmount,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking;
  actor: Actor;
  suggestedAmount: number;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PaymentInputValues, unknown, PaymentInput>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: suggestedAmount > 0 ? suggestedAmount : undefined,
      paymentDate: todayISO(),
      method: "BANK_TRANSFER",
      externalReference: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        amount: suggestedAmount > 0 ? suggestedAmount : undefined,
        paymentDate: todayISO(),
        method: "BANK_TRANSFER",
        externalReference: "",
        notes: "",
      });
    }
  }, [open, reset, suggestedAmount]);

  const onSubmit = (values: PaymentInput) => {
    const result = store.recordPayment(booking.id, values, actor);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Payment recorded");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>
            Booking {booking.reference}. Recording a payment updates the payment status
            automatically from the recorded amounts.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="payment-amount" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Amount (IDR)
              </Label>
              <Input
                id="payment-amount"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                className={fieldClass}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? "payment-amount-error" : undefined}
                {...register("amount", { valueAsNumber: true })}
              />
              {errors.amount ? (
                <p id="payment-amount-error" role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.amount.message}
                </p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="payment-date" className="mb-1.5 text-[13px] font-semibold text-muted-text">
                Payment date
              </Label>
              <Input
                id="payment-date"
                type="date"
                max={todayISO()}
                className={fieldClass}
                aria-invalid={Boolean(errors.paymentDate)}
                aria-describedby={errors.paymentDate ? "payment-date-error" : undefined}
                {...register("paymentDate")}
              />
              {errors.paymentDate ? (
                <p id="payment-date-error" role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                  {errors.paymentDate.message}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <Label htmlFor="payment-method" className="mb-1.5 text-[13px] font-semibold text-muted-text">
              Method
            </Label>
            <select id="payment-method" className="h-10 w-full rounded-lg border border-input bg-white px-2.5 text-sm" {...register("method")}>
              <option value="BANK_TRANSFER">Bank transfer</option>
              <option value="CASH">Cash</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <Label htmlFor="payment-reference" className="mb-1.5 text-[13px] font-semibold text-muted-text">
              External reference <span className="font-normal">(optional)</span>
            </Label>
            <Input id="payment-reference" placeholder="Transfer reference" className={fieldClass} {...register("externalReference")} />
          </div>

          <div>
            <Label htmlFor="payment-notes" className="mb-1.5 text-[13px] font-semibold text-muted-text">
              Notes <span className="font-normal">(optional)</span>
            </Label>
            <Textarea id="payment-notes" rows={2} className="bg-white" {...register("notes")} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save payment</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
