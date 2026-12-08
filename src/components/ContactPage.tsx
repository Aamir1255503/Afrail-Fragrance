import { CheckCircle2, Mail, MapPin, Clock, Phone } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { BRAND_CONFIG } from '../data/storeData';
import { submitContactInquiry } from '../services/api';
import { ContactInquiryResponse, Perfume } from '../types/store';
import { MountReveal } from './MotionPrimitives';

interface ContactPageProps {
  perfumes: Perfume[];
}

export function ContactPage({ perfumes }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [perfumeTopic, setPerfumeTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState<ContactInquiryResponse | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim() || isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);

    try {
      const res = await submitContactInquiry({
        name: name.trim(),
        email: email.trim(),
        topic: perfumeTopic,
        message: message.trim(),
      });
      setConfirmation(res);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send your message. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="pt-28 pb-20 bg-[#040504] min-h-[85vh]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Header */}
        <MountReveal>
          <div className="pb-8 mb-10 border-b border-[#D6DADC]/12">
            <p className="text-xs font-medium tracking-wider uppercase text-[#A6D472] mb-2">
              {BRAND_CONFIG.brandName} Concierge
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F3F5F2]">
              Contact Us
            </h1>
            <p className="text-sm text-[#A6B0A4] mt-3 max-w-xl">
              Reach our fragrance specialists for private scent consultations, corporate gifting,
              custom engraving, or order assistance.
            </p>
          </div>
        </MountReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Atelier Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 sm:p-7 bg-[#0B110A] border border-[#D6DADC]/14 rounded-xl space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
                Flagship Atelier & Concierge
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#A6D472] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <span className="block font-medium text-[#F3F5F2]">Boutique Address</span>
                    <span className="text-[#A6B0A4]">{BRAND_CONFIG.boutique.address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#A6D472] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <span className="block font-medium text-[#F3F5F2]">Visiting Hours</span>
                    <span className="text-[#A6B0A4]">{BRAND_CONFIG.boutique.hours}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#A6D472] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <span className="block font-medium text-[#F3F5F2]">Direct Line</span>
                    <span className="text-[#A6B0A4] tabular-nums">{BRAND_CONFIG.boutique.phone}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#A6D472] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <span className="block font-medium text-[#F3F5F2]">Concierge Email</span>
                    <span className="text-[#A6D472]">{BRAND_CONFIG.boutique.email}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 bg-[#0B110A] border border-[#A6D472]/18 rounded-xl">
              {confirmation ? (
                <div className="py-10 text-center space-y-4">
                  <CheckCircle2 className="w-10 h-10 text-[#A6D472] mx-auto" />
                  <h2 className="font-display text-3xl font-semibold text-[#F3F5F2]">
                    Message Received · #{confirmation.ticketId}
                  </h2>
                  <p className="text-sm text-[#A6B0A4] max-w-md mx-auto">
                    {confirmation.message}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmation(null);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="mt-2 px-5 py-2.5 text-xs font-semibold bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] rounded-md transition-colors cursor-pointer"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
                    Send a Direct Note
                  </h2>

                  {submitError && (
                    <div className="p-3 bg-[#182414] border border-[#A6D472]/45 rounded-md text-xs text-[#F3F5F2]">
                      {submitError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                      Subject / Fragrance
                    </label>
                    <select
                      id="contact-topic"
                      value={perfumeTopic}
                      onChange={(e) => setPerfumeTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                    >
                      <option value="General Inquiry">General Inquiry & Scent Consultation</option>
                      <option value="Order Assistance">Order & Delivery Assistance</option>
                      <option value="Private Gifting">Corporate & Private Gifting</option>
                      {perfumes.map((p) => (
                        <option key={p.id} value={p.perfume_name}>
                          Perfume Inquiry: {p.perfume_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-msg" className="block text-xs font-medium text-[#A6B0A4] mb-1.5">
                      Message
                    </label>
                    <textarea
                      id="contact-msg"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us what notes you enjoy or how we can assist..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#040504] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 min-h-[44px] bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] text-sm font-semibold rounded-md transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
