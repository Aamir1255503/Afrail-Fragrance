import { ArrowLeft, CheckCircle2, Minus, Plus, Trash2, ShieldCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { BRAND_CONFIG } from '../data/storeData';
import { createOrder, validatePromoCode } from '../services/api';
import { BagItem, CreateOrderResponse, Perfume } from '../types/store';
import { PerfumeImage } from './PerfumeImage';

interface CheckoutPageProps {
  perfumes: Perfume[];
  items: BagItem[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onAddToBag: (perfume: Perfume, size: string, price: number, quantity?: number) => void;
  onBackToShop: () => void;
}

export function CheckoutPage({
  perfumes,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  onAddToBag,
  onBackToShop,
}: CheckoutPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const [deliveryTier, setDeliveryTier] = useState<'standard' | 'priority'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');
  const [cardLastFour, setCardLastFour] = useState('');

  const [promoInput, setPromoInput] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState('');
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<CreateOrderResponse | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = appliedPromoCode ? Math.min(subtotal, promoDiscount || Math.round(subtotal * 0.1)) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);

  const shippingFee =
    items.length === 0
      ? 0
      : deliveryTier === 'priority'
      ? BRAND_CONFIG.priorityShippingFee
      : discountedSubtotal >= BRAND_CONFIG.freeShippingThreshold
      ? 0
      : BRAND_CONFIG.standardShippingFee;

  const total = discountedSubtotal + shippingFee;

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setIsValidatingPromo(true);
    setPromoMessage('');
    try {
      const res = await validatePromoCode({ code, subtotal });
      if (res.valid) {
        setAppliedPromoCode(res.code);
        setPromoDiscount(res.discountAmount);
      } else {
        setAppliedPromoCode('');
        setPromoDiscount(0);
      }
      setPromoMessage(res.message);
    } catch (err) {
      setAppliedPromoCode('');
      setPromoDiscount(0);
      setPromoMessage(err instanceof Error ? err.message : 'Unable to verify promo code.');
    } finally {
      setIsValidatingPromo(false);
    }
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || isSubmitting) return;

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !streetAddress.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      setFormError('Please fill in all required shipping and contact fields.');
      return;
    }

    if (paymentMethod === 'card' && cardLastFour.trim().length < 4) {
      setFormError('Please enter your card number or switch to Cash on Delivery.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    try {
      const orderResponse = await createOrder(
        {
          customerName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          streetAddress: streetAddress.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          deliveryTier,
          paymentMethod,
          cardLastFour: paymentMethod === 'card' ? cardLastFour.trim().slice(-4) : undefined,
          promoCode: appliedPromoCode || undefined,
          items: items.map((item) => ({
            perfumeId: item.perfumeId,
            name: item.name,
            size: item.size,
            unitPrice: item.price,
            quantity: item.quantity,
          })),
          subtotal,
          discount,
          shippingFee,
          totalAmount: total,
        },
        items
      );

      setReceipt(orderResponse);
      onClearBag();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not submit order. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const quickAddPerfume = perfumes[0];

  if (receipt) {
    return (
      <section className="pt-28 pb-20 bg-[#040504] min-h-[85vh]">
        <div className="max-w-2xl mx-auto px-5 sm:px-8">
          <div className="p-7 sm:p-10 bg-[#0B110A] border border-[#A6D472]/35 rounded-xl space-y-6">
            <div className="flex items-start gap-3.5">
              <CheckCircle2 className="w-7 h-7 text-[#A6D472] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#A6D472]">
                  Order Confirmed
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F3F5F2] mt-1">
                  Order #{receipt.orderNumber} {receipt.status}
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-y border-[#D6DADC]/12 text-xs">
              <div>
                <span className="block text-[#717C6F] mb-1">Recipient</span>
                <span className="text-[#F3F5F2] font-medium block">{receipt.customerName}</span>
                <span className="text-[#A6B0A4] block">{receipt.email}</span>
                <span className="text-[#A6B0A4] block">{receipt.phone}</span>
              </div>
              <div>
                <span className="block text-[#717C6F] mb-1">Delivery & Payment</span>
                <span className="text-[#F3F5F2] block">{receipt.fullAddress}</span>
                <span className="text-[#A6B0A4] block mt-1">{receipt.deliveryTier}</span>
                <span className="text-[#A6D472] block">{receipt.paymentMethod}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#A6B0A4]">
                Bottles Ordered
              </h2>
              {receipt.items.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between text-sm py-1.5 border-b border-[#D6DADC]/8 last:border-b-0"
                >
                  <span className="text-[#F3F5F2]">
                    {item.quantity} × {item.name}{' '}
                    <span className="text-xs text-[#A6B0A4] tabular-nums">({item.size})</span>
                  </span>
                  <span className="tabular-nums text-[#D6DADC] font-medium">
                    {BRAND_CONFIG.currencySymbol}
                    {item.price * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 pt-3 border-t border-[#D6DADC]/14 text-sm">
              <div className="flex justify-between text-[#A6B0A4]">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {BRAND_CONFIG.currencySymbol}
                  {receipt.subtotal}
                </span>
              </div>
              {receipt.discount > 0 && (
                <div className="flex justify-between text-[#A6D472]">
                  <span>Promo Discount</span>
                  <span className="tabular-nums">
                    -{BRAND_CONFIG.currencySymbol}
                    {receipt.discount}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#A6B0A4]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {receipt.shipping === 0
                    ? 'Complimentary'
                    : `${BRAND_CONFIG.currencySymbol}${receipt.shipping}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-[#F3F5F2]">
                <span>Total Paid / Payable</span>
                <span className="tabular-nums text-[#A6D472]">
                  {BRAND_CONFIG.currencySymbol}
                  {receipt.total}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setReceipt(null);
                onBackToShop();
              }}
              className="w-full py-3 px-6 min-h-[44px] bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              Return to {BRAND_CONFIG.brandName} Shop
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-28 pb-20 bg-[#040504] min-h-[85vh]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Back link & Title */}
        <div className="mb-8 pb-6 border-b border-[#D6DADC]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={onBackToShop}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A6B0A4] hover:text-[#A6D472] mb-3 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Shop</span>
            </button>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F3F5F2]">
              Checkout
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-[#A6B0A4]">
            <ShieldCheck className="w-4 h-4 text-[#A6D472]" aria-hidden="true" />
            <span>Insured Dispatch · Cash on Delivery & Card Accepted</span>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="py-16 px-6 bg-[#0B110A] border border-[#D6DADC]/14 rounded-xl text-center max-w-xl mx-auto space-y-4">
            <h2 className="font-display text-3xl text-[#F3F5F2]">Your Checkout Bag is Empty</h2>
            <p className="text-sm text-[#A6B0A4]">
              Add one or more {BRAND_CONFIG.brandName} creations to your bag to complete your order.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onBackToShop}
                className="px-6 py-3 text-xs font-semibold bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] rounded-md transition-colors cursor-pointer"
              >
                Browse Perfume Catalog
              </button>
              {quickAddPerfume && (
                <button
                  type="button"
                  onClick={() =>
                    onAddToBag(
                      quickAddPerfume,
                      '50 ml',
                      quickAddPerfume.price_50ml,
                      1
                    )
                  }
                  className="px-5 py-3 text-xs font-medium bg-[#040504] hover:bg-[#182414] text-[#F3F5F2] border border-[#D6DADC]/20 rounded-md transition-colors cursor-pointer"
                >
                  Quick-Add {quickAddPerfume.perfume_name} ({BRAND_CONFIG.currencySymbol}
                  {quickAddPerfume.price_50ml})
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Shipping & Payment Form */}
            <form
              id="checkout-form"
              onSubmit={handlePlaceOrder}
              className="lg:col-span-7 space-y-6"
            >
              {formError && (
                <div className="p-4 bg-[#182414] border border-[#A6D472]/50 rounded-lg text-xs text-[#F3F5F2]">
                  {formError}
                </div>
              )}

              {/* Contact & Shipping */}
              <div className="p-6 sm:p-7 bg-[#0B110A] border border-[#D6DADC]/14 rounded-xl space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
                  1. Contact & Shipping Address
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="co-name" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Zayd Afrail"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                    />
                  </div>

                  <div>
                    <label htmlFor="co-email" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                    />
                  </div>

                  <div>
                    <label htmlFor="co-phone" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="co-street" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                      Street Address
                    </label>
                    <input
                      id="co-street"
                      type="text"
                      required
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      placeholder="House 14, Emerald Boulevard"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                    />
                  </div>

                  <div>
                    <label htmlFor="co-city" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                      City
                    </label>
                    <input
                      id="co-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Karachi / Dubai / London"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                    />
                  </div>

                  <div>
                    <label htmlFor="co-postal" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                      Postal Code
                    </label>
                    <input
                      id="co-postal"
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="75500"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Speed */}
              <div className="p-6 sm:p-7 bg-[#0B110A] border border-[#D6DADC]/14 rounded-xl space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
                  2. Delivery Method
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryTier('standard')}
                    className={`p-4 text-left rounded-lg border transition-colors cursor-pointer ${
                      deliveryTier === 'standard'
                        ? 'bg-[#182414] border-[#A6D472]/65'
                        : 'bg-[#040504] border-[#D6DADC]/14 hover:border-[#D6DADC]/30'
                    }`}
                  >
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-sm font-semibold text-[#F3F5F2]">Standard Courier</span>
                      <span className="text-xs font-semibold text-[#A6D472] tabular-nums">
                        {discountedSubtotal >= BRAND_CONFIG.freeShippingThreshold
                          ? 'Free'
                          : `${BRAND_CONFIG.currencySymbol}${BRAND_CONFIG.standardShippingFee}`}
                      </span>
                    </div>
                    <p className="text-xs text-[#A6B0A4]">
                      3–5 business days · Free over {BRAND_CONFIG.currencySymbol}
                      {BRAND_CONFIG.freeShippingThreshold}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryTier('priority')}
                    className={`p-4 text-left rounded-lg border transition-colors cursor-pointer ${
                      deliveryTier === 'priority'
                        ? 'bg-[#182414] border-[#A6D472]/65'
                        : 'bg-[#040504] border-[#D6DADC]/14 hover:border-[#D6DADC]/30'
                    }`}
                  >
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-sm font-semibold text-[#F3F5F2]">Priority Air Express</span>
                      <span className="text-xs font-semibold text-[#D6DADC] tabular-nums">
                        {BRAND_CONFIG.currencySymbol}
                        {BRAND_CONFIG.priorityShippingFee}
                      </span>
                    </div>
                    <p className="text-xs text-[#A6B0A4]">1–2 business days · Temperature-shielded</p>
                  </button>
                </div>
              </div>

              {/* Payment Method */}
              <div className="p-6 sm:p-7 bg-[#0B110A] border border-[#D6DADC]/14 rounded-xl space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
                  3. Payment Option
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`p-4 text-left rounded-lg border transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'bg-[#182414] border-[#A6D472]/65'
                        : 'bg-[#040504] border-[#D6DADC]/14 hover:border-[#D6DADC]/30'
                    }`}
                  >
                    <span className="block text-sm font-semibold text-[#F3F5F2] mb-1">
                      Cash on Delivery (COD)
                    </span>
                    <p className="text-xs text-[#A6B0A4]">Pay in cash upon sealed parcel arrival.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-4 text-left rounded-lg border transition-colors cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'bg-[#182414] border-[#A6D472]/65'
                        : 'bg-[#040504] border-[#D6DADC]/14 hover:border-[#D6DADC]/30'
                    }`}
                  >
                    <span className="block text-sm font-semibold text-[#F3F5F2] mb-1">
                      Credit / Debit Card
                    </span>
                    <p className="text-xs text-[#A6B0A4]">Visa, Mastercard, or UnionPay.</p>
                  </button>
                </div>

                {paymentMethod === 'card' && (
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label htmlFor="co-card" className="block text-xs text-[#A6B0A4] mb-1">
                        Card Number
                      </label>
                      <input
                        id="co-card"
                        type="text"
                        inputMode="numeric"
                        maxLength={19}
                        value={cardLastFour}
                        onChange={(e) => setCardLastFour(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472] tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="co-exp" className="block text-xs text-[#A6B0A4] mb-1">
                        Expiry
                      </label>
                      <input
                        id="co-exp"
                        type="text"
                        placeholder="08/29"
                        maxLength={5}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472] tabular-nums"
                      />
                    </div>
                  </div>
                )}
              </div>
            </form>

            {/* Right Column: Order Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 p-6 sm:p-7 bg-[#0B110A] border border-[#A6D472]/20 rounded-xl space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
                Order Summary
              </h2>

              <div className="divide-y divide-[#D6DADC]/10 max-h-[340px] overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.key} className="py-3.5 flex gap-3.5">
                    <div className="w-16 h-16 rounded-md overflow-hidden bg-[#040504] border border-[#D6DADC]/14 shrink-0">
                      <PerfumeImage
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline gap-2">
                        <span className="font-display text-lg font-semibold text-[#F3F5F2] truncate">
                          {item.name}
                        </span>
                        <span className="text-sm font-semibold text-[#D6DADC] tabular-nums">
                          {BRAND_CONFIG.currencySymbol}
                          {item.price * item.quantity}
                        </span>
                      </div>
                      <p className="text-xs text-[#A6B0A4] tabular-nums">{item.size}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center border border-[#D6DADC]/18 rounded bg-[#040504]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 inline-flex items-center justify-center text-[#A6B0A4] hover:text-[#F3F5F2] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs tabular-nums text-[#F3F5F2]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 inline-flex items-center justify-center text-[#A6B0A4] hover:text-[#F3F5F2] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          className="text-xs text-[#717C6F] hover:text-[#F3F5F2] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code */}
              <div className="pt-2 border-t border-[#D6DADC]/12">
                <label htmlFor="promo-code" className="block text-xs text-[#A6B0A4] mb-1.5">
                  Privilege Code (Use <span className="text-[#A6D472] font-medium">{BRAND_CONFIG.defaultPromoCode}</span>)
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={BRAND_CONFIG.defaultPromoCode}
                    className="flex-1 px-3 py-2 text-xs bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472] uppercase"
                  />
                  <button
                    type="button"
                    disabled={isValidatingPromo}
                    onClick={handleApplyPromo}
                    className="px-4 py-2 text-xs font-medium bg-[#182414] hover:bg-[#2F4E1E] text-[#A6D472] border border-[#A6D472]/35 rounded-md transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isValidatingPromo ? 'Checking...' : 'Apply'}
                  </button>
                </div>
                {promoMessage && (
                  <p className="text-xs mt-1.5 text-[#A6D472]">{promoMessage}</p>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-2 pt-3 border-t border-[#D6DADC]/12 text-sm">
                <div className="flex justify-between text-[#A6B0A4]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#F3F5F2]">
                    {BRAND_CONFIG.currencySymbol}
                    {subtotal}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#A6D472]">
                    <span>Privilege Discount</span>
                    <span className="tabular-nums">
                      -{BRAND_CONFIG.currencySymbol}
                      {discount}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#A6B0A4]">
                  <span>Shipping</span>
                  <span className="tabular-nums text-[#F3F5F2]">
                    {shippingFee === 0 ? 'Complimentary' : `${BRAND_CONFIG.currencySymbol}${shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#D6DADC]/12 text-base font-semibold text-[#F3F5F2]">
                  <span>Total</span>
                  <span className="tabular-nums text-[#A6D472]">
                    {BRAND_CONFIG.currencySymbol}
                    {total}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                form="checkout-form"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 min-h-[46px] bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] text-sm font-semibold rounded-md transition-colors cursor-pointer disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Confirming Order...'
                  : `Place Order — ${BRAND_CONFIG.currencySymbol}${total}`}
              </button>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
