import { useState, type FormEvent, type ReactNode } from 'react';
import { CheckCircle2, Minus, Plus, Trash2 } from 'lucide-react';
import Modal from '@/components/Modal';
import type { CartLine } from '@/hooks/useCart';
import { CATEGORY_LABEL, formatPrice } from '@/lib/catalog';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  lines: CartLine[];
  subtotalCents: number;
  onQuantityChange: (productId: string, quantity: number) => void;
  onOrderPlaced: () => void;
}

type Step = 'bag' | 'checkout' | 'confirmed';

interface CheckoutForm {
  name: string;
  email: string;
  address: string;
}

type CheckoutErrors = Partial<Record<keyof CheckoutForm, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TITLE: Record<Step, string> = {
  bag: 'Your bag',
  checkout: 'Checkout',
  confirmed: 'Order confirmed',
};

function validate(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!form.name.trim()) errors.name = 'Please enter your name.';
  if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Enter a valid email address.';
  if (form.address.trim().length < 5) errors.address = 'Enter a full delivery address.';
  return errors;
}

export default function CartDrawer({
  open,
  onClose,
  lines,
  subtotalCents,
  onQuantityChange,
  onOrderPlaced,
}: CartDrawerProps) {
  const [step, setStep] = useState<Step>('bag');
  const [form, setForm] = useState<CheckoutForm>({ name: '', email: '', address: '' });
  const [errors, setErrors] = useState<CheckoutErrors>({});

  const handleClose = () => {
    setStep('bag');
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setStep('confirmed');
    onOrderPlaced();
  };

  const updateField = (field: keyof CheckoutForm, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  return (
    <Modal open={open} onClose={handleClose} title={TITLE[step]} variant="drawer">
      {step === 'bag' && (
        <div className="flex h-full flex-col">
          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <p className="font-display text-2xl text-stone-900">Your bag is empty</p>
              <p className="mt-2 text-sm text-stone-600">Add pieces from the shop to start your order.</p>
              <button type="button" onClick={handleClose} className="btn-primary mt-6">
                Keep browsing
              </button>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-stone-200 px-6">
                {lines.map(({ product, quantity }) => (
                  <li key={product.id} className="flex gap-4 py-5">
                    <img src={product.imageUrl} alt="" className="h-24 w-20 shrink-0 rounded-xl object-cover" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs text-stone-500">{CATEGORY_LABEL[product.category]}</p>
                          <p className="truncate text-sm font-medium text-stone-900">{product.name}</p>
                          <p className="text-xs text-stone-500">{product.colorName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onQuantityChange(product.id, 0)}
                          aria-label={`Remove ${product.name}`}
                          className="btn-ghost !p-1.5"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center gap-1 rounded-full border border-stone-300 bg-white p-1">
                          <button
                            type="button"
                            onClick={() => onQuantityChange(product.id, quantity - 1)}
                            aria-label={`Decrease ${product.name}`}
                            className="btn-ghost !p-1.5"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => onQuantityChange(product.id, quantity + 1)}
                            aria-label={`Increase ${product.name}`}
                            className="btn-ghost !p-1.5"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-stone-900">
                          {formatPrice(product.priceCents * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-stone-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-stone-600">Subtotal</span>
                  <span className="text-lg font-semibold text-stone-900">{formatPrice(subtotalCents)}</span>
                </div>
                <button type="button" onClick={() => setStep('checkout')} className="btn-primary mt-5 w-full">
                  Checkout
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {step === 'checkout' && (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 p-6">
          <Field label="Full name" error={errors.name}>
            <input
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              autoComplete="name"
              className="field"
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              autoComplete="email"
              className="field"
            />
          </Field>
          <Field label="Delivery address" error={errors.address}>
            <textarea
              rows={3}
              value={form.address}
              onChange={(event) => updateField('address', event.target.value)}
              autoComplete="street-address"
              className="field resize-none"
            />
          </Field>

          <div className="mt-2 flex items-center justify-between border-t border-stone-200 pt-5">
            <span className="text-sm text-stone-600">Total</span>
            <span className="text-lg font-semibold text-stone-900">{formatPrice(subtotalCents)}</span>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep('bag')} className="btn-secondary flex-1">
              Back
            </button>
            <button type="submit" className="btn-primary flex-1">
              Place order
            </button>
          </div>
        </form>
      )}

      {step === 'confirmed' && (
        <div className="flex flex-col items-center p-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-100 text-forest-800">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <p className="mt-5 font-display text-2xl text-stone-900">Thank you, {form.name.trim()}.</p>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Your order is in. This is a prototype, so no payment was taken and nothing will be shipped.
          </p>
          <button type="button" onClick={handleClose} className="btn-primary mt-6">
            Keep browsing
          </button>
        </div>
      )}
    </Modal>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-stone-800">{label}</span>
      {children}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}
