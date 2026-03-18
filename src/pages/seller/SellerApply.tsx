import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Store,
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  Headphones,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { applyStore } from "@/api/store.api";

const benefits = [
  { icon: TrendingUp, title: "Reach Millions", desc: "Access our growing customer base across India" },
  { icon: ShieldCheck, title: "Secure Payments", desc: "Get paid directly to your bank account" },
  { icon: Headphones, title: "Seller Support", desc: "Dedicated team to help you grow" },
];

export default function SellerApply() {
  const navigate = useNavigate();
  const [step, setStep] = useState<"info" | "submitted">("info");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    storeName: "",
    description: "",
    businessEmail: "",
    businessPhone: "",
    businessAddress: "",
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.storeName || !form.businessEmail || !form.businessPhone || !form.businessAddress) return;
    setIsSubmitting(true);
    setError("");

    try {
      await applyStore({
        name: form.storeName,
        description: form.description || undefined,
        businessEmail: form.businessEmail,
        businessPhone: form.businessPhone,
        businessAddress: form.businessAddress,
      });
      setStep("submitted");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      setError(msg || "Failed to submit application. You may already have a pending application.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === "submitted") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-green-100 mx-auto mb-6 dark:bg-green-900/30">
          <CheckCircle className="size-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Application Submitted!</h1>
        <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
          Your store application has been submitted for review. Our team will review it and get back to you within 24-48 hours.
        </p>
        <div className="rounded-xl border bg-muted/30 p-4 mb-6 text-left">
          <h3 className="text-sm font-semibold mb-2">What happens next?</h3>
          <ol className="space-y-2">
            <li className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground mt-0.5">1</span>
              Our team reviews your application
            </li>
            <li className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground mt-0.5">2</span>
              You receive an email with the approval status
            </li>
            <li className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground mt-0.5">3</span>
              Once approved, SELLER role is auto-assigned to your account
            </li>
            <li className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground mt-0.5">4</span>
              Start adding products and selling!
            </li>
          </ol>
        </div>
        <Button onClick={() => navigate("/")} className="gap-1.5">
          Back to Home
          <ArrowRight className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto mb-4">
          <Store className="size-7" />
        </div>
        <h1 className="text-2xl font-bold">Become a Seller</h1>
        <p className="text-muted-foreground mt-1">
          Open your store and start selling to millions of customers
        </p>
      </div>

      {/* Benefits */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {benefits.map((b) => (
          <div key={b.title} className="flex flex-col items-center text-center rounded-xl border p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-2">
              <b.icon className="size-5" />
            </div>
            <h3 className="text-xs font-semibold">{b.title}</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5">{b.desc}</p>
          </div>
        ))}
      </div>

      {/* Form */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-sm font-semibold mb-4">Store Application</h2>

          {error && (
            <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-xs mb-1">Store Name *</Label>
              <Input
                value={form.storeName}
                onChange={(e) => handleChange("storeName", e.target.value)}
                placeholder="e.g., TechWorld, FashionHub"
                className="h-9 text-sm"
                required
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                This will be your public store name visible to customers
              </p>
            </div>

            <div>
              <Label className="text-xs mb-1">Store Description</Label>
              <textarea
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                rows={3}
                maxLength={500}
                className="flex w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                placeholder="Tell customers what your store is about..."
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                {form.description.length}/500 characters
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label className="text-xs mb-1">Business Email *</Label>
                <Input
                  type="email"
                  value={form.businessEmail}
                  onChange={(e) => handleChange("businessEmail", e.target.value)}
                  placeholder="store@example.com"
                  className="h-9 text-sm"
                  required
                />
              </div>
              <div>
                <Label className="text-xs mb-1">Business Phone *</Label>
                <Input
                  value={form.businessPhone}
                  onChange={(e) => handleChange("businessPhone", e.target.value)}
                  placeholder="+91 98765 43210"
                  className="h-9 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="text-xs mb-1">Business Address *</Label>
              <textarea
                value={form.businessAddress}
                onChange={(e) => handleChange("businessAddress", e.target.value)}
                rows={2}
                className="flex w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                placeholder="Full business address"
                required
              />
            </div>

            <Button type="submit" size="lg" className="w-full gap-2" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Application
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
