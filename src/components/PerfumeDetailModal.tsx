import { X, Plus, Minus, Check, Star } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { submitReview } from '../services/api';
import { CustomerReview, Perfume } from '../types/store';
import { PerfumeImage } from './PerfumeImage';

interface PerfumeDetailModalProps {
  perfume: Perfume | null;
  initialSize?: string;
  reviews: CustomerReview[];
  onReviewSubmitted: (review: CustomerReview) => void;
  onClose: () => void;
  onAddToBag: (perfume: Perfume, size: string, price: number, quantity: number) => void;
}

export function PerfumeDetailModal({
  perfume,
  initialSize,
  reviews,
  onReviewSubmitted,
  onClose,
  onAddToBag,
}: PerfumeDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<'50 ml' | '100 ml'>('50 ml');
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  const [reviewerName, setReviewerName] = useState('');
  const [reviewerContext, setReviewerContext] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    if (perfume) {
      setSelectedSize(initialSize === '100 ml' ? '100 ml' : '50 ml');
      setActiveImage(perfume.images[0] || perfume.image);
      setQuantity(1);
      setAddedFeedback(false);
      setReviewError('');
      setReviewSuccess(false);
    }
  }, [perfume, initialSize]);

  useEffect(() => {
    if (!perfume) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [perfume, onClose]);

  if (!perfume) return null;

  const activePrice = selectedSize === '100 ml' ? perfume.price_100ml : perfume.price_50ml;
  const inStock = perfume.stock > 0;
  const gallery = perfume.images.length > 0 ? perfume.images : [perfume.image];
  const productReviews = reviews.filter((r) => r.perfumeId === perfume.id);

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !comment.trim() || isSubmittingReview) return;

    setReviewError('');
    setReviewSuccess(false);
    setIsSubmittingReview(true);

    try {
      const created = await submitReview(
        {
          perfumeId: perfume.id,
          reviewerName: reviewerName.trim(),
          reviewerContext: reviewerContext.trim() || 'Verified Customer',
          volume: selectedSize,
          rating,
          comment: comment.trim(),
        },
        perfume.perfume_name
      );
      onReviewSubmitted(created);
      setReviewerName('');
      setReviewerContext('');
      setRating(5);
      setComment('');
      setReviewSuccess(true);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleAdd = () => {
    if (!inStock) return;
    onAddToBag(perfume, selectedSize, activePrice, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#040504]/88 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#0B110A] border border-[#A6D472]/22 rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close perfume details"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#040504]/85 text-[#D6DADC] hover:text-[#F3F5F2] border border-[#D6DADC]/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Visual & Linked Images */}
          <div className="md:col-span-5 bg-[#040504] flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#D6DADC]/12">
            <div className="aspect-[4/3] md:aspect-auto md:flex-1 min-h-[280px] relative overflow-hidden">
              <PerfumeImage
                src={activeImage || perfume.image}
                alt={`${perfume.perfume_name} bottle`}
                className="w-full h-full object-cover"
              />
            </div>
            {gallery.length > 1 && (
              <div className="p-3 flex items-center gap-2 overflow-x-auto border-t border-[#D6DADC]/12">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`w-14 h-14 rounded-md overflow-hidden border shrink-0 cursor-pointer ${
                      (activeImage || perfume.image) === imgUrl
                        ? 'border-[#A6D472]'
                        : 'border-[#D6DADC]/20 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <PerfumeImage src={imgUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase & Details */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#A6B0A4] mb-2">
                <span>{perfume.category_name}</span>
                <span aria-hidden="true">·</span>
                <span>{perfume.subcategory_name}</span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h2 id="pdp-title" className="font-display text-3xl sm:text-4xl font-semibold text-[#F3F5F2]">
                  {perfume.perfume_name}
                </h2>
                <div className="text-right">
                  <span className="text-2xl font-semibold text-[#D6DADC] tabular-nums">
                    ${activePrice * quantity}
                  </span>
                  <p className={`text-xs font-medium mt-0.5 ${inStock ? 'text-[#A6D472]' : 'text-red-400'}`}>
                    {inStock ? `In Stock (${perfume.stock} available)` : 'Out of Stock'}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] text-[#A6B0A4] leading-relaxed">
              {perfume.description}
            </p>

            {/* Purchase Controls */}
            <div className="p-4 bg-[#040504] border border-[#D6DADC]/14 rounded-lg flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-xs text-[#A6B0A4] mb-1.5">Select Volume</span>
                  <div className="inline-flex items-center gap-1.5">
                    {(['50 ml', '100 ml'] as const).map((size) => {
                      const active = size === selectedSize;
                      const price = size === '100 ml' ? perfume.price_100ml : perfume.price_50ml;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors tabular-nums cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#182414] text-[#A6D472] border border-[#A6D472]/65'
                              : 'bg-[#0B110A] text-[#A6B0A4] hover:text-[#F3F5F2] border border-[#D6DADC]/14'
                          }`}
                        >
                          {size} — ${price}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs text-[#A6B0A4] mb-1.5">Quantity</span>
                  <div className="inline-flex items-center border border-[#D6DADC]/20 rounded-md bg-[#0B110A]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 inline-flex items-center justify-center text-[#A6B0A4] hover:text-[#F3F5F2] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-xs font-semibold tabular-nums text-[#F3F5F2]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(Math.max(1, perfume.stock), q + 1))}
                      aria-label="Increase quantity"
                      className="w-9 h-9 inline-flex items-center justify-center text-[#A6B0A4] hover:text-[#F3F5F2] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleAdd}
                className={`w-full py-3 px-6 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-semibold rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6DADC] disabled:opacity-50 disabled:cursor-not-allowed ${
                  addedFeedback
                    ? 'bg-[#74A84B] text-[#040504]'
                    : 'bg-[#A6D472] hover:bg-[#B8E288] text-[#040504]'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added {quantity} × {perfume.perfume_name} ({selectedSize})</span>
                  </>
                ) : (
                  <span>
                    {inStock ? `Add to Bag — $${activePrice * quantity}` : 'Out of Stock'}
                  </span>
                )}
              </button>
            </div>

            {/* Notes */}
            <div className="space-y-2 pt-2 border-t border-[#D6DADC]/12">
              <h3 className="font-display text-lg font-semibold text-[#F3F5F2]">Notes</h3>
              <p className="text-sm text-[#A6B0A4]">{perfume.notes}</p>
            </div>

            {/* Customer Reviews & Write a Review */}
            <div className="space-y-4 pt-4 border-t border-[#D6DADC]/12">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#F3F5F2]">
                  Customer Reviews ({productReviews.length})
                </h3>
                {productReviews.length > 0 && (
                  <span className="text-xs text-[#A6D472] tabular-nums">
                    {(
                      productReviews.reduce((sum, r) => sum + r.rating, 0) /
                      productReviews.length
                    ).toFixed(1)}{' '}
                    / 5.0
                  </span>
                )}
              </div>

              {productReviews.length > 0 ? (
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {productReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3 bg-[#040504] border border-[#D6DADC]/12 rounded-lg space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#F3F5F2]">
                          {rev.reviewerName}{' '}
                          <span className="font-normal text-[#717C6F]">· {rev.reviewerContext}</span>
                        </span>
                        <div className="flex items-center gap-0.5 text-[#A6D472]">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3 h-3 fill-[#A6D472]" aria-hidden="true" />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-[#A6B0A4] leading-relaxed">“{rev.comment}”</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#717C6F]">
                  No reviews yet for {perfume.perfume_name}. Be the first to share your experience.
                </p>
              )}

              <form
                onSubmit={handleReviewSubmit}
                className="p-4 bg-[#040504] border border-[#A6D472]/18 rounded-lg space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F3F5F2]">Write a Review</span>
                  <div className="flex items-center gap-1" role="group" aria-label="Select rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`${star} stars`}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 transition-colors ${
                            star <= rating
                              ? 'text-[#A6D472] fill-[#A6D472]'
                              : 'text-[#717C6F]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {reviewError && <p className="text-xs text-red-400">{reviewError}</p>}
                {reviewSuccess && (
                  <p className="text-xs text-[#A6D472]">Thank you! Your review has been published.</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Your Name *"
                    className="w-full px-3 py-2 text-xs bg-[#0B110A] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                  />
                  <input
                    type="text"
                    value={reviewerContext}
                    onChange={(e) => setReviewerContext(e.target.value)}
                    placeholder="City or Role (optional)"
                    className="w-full px-3 py-2 text-xs bg-[#0B110A] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                  />
                </div>

                <textarea
                  required
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={`Share your thoughts on ${perfume.perfume_name}...`}
                  className="w-full px-3 py-2 text-xs bg-[#0B110A] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472] resize-none"
                />

                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-4 py-2 text-xs font-semibold bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] rounded-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
