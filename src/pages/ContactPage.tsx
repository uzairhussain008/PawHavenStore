import React, { useState } from 'react';
import { Check, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { getRouteSeo } from '../lib/seo';
import { Breadcrumbs } from '../components/Breadcrumbs';

export function ContactPage() {
  const seo = getRouteSeo('/contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General enquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [mailtoHref, setMailtoHref] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = 'Please enter your name.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message = 'Please include a short message (at least 10 characters).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setMailtoHref(null);
      return;
    }

    setErrors({});
    const subject = encodeURIComponent(`[Pawhaven] ${topic} — ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\n${message.trim()}`
    );
    setMailtoHref(`mailto:${SITE_CONFIG.contactFormEmailTarget}?subject=${subject}&body=${body}`);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Breadcrumbs items={seo.breadcrumbs} />

      <header className="max-w-2xl mb-10">
        <h1 className="font-display text-[40px] sm:text-[48px] font-semibold tracking-[-0.02em] text-[#111111]">
          Contact {SITE_CONFIG.businessName}
        </h1>
        <p className="mt-3 text-[18px] text-[#55585C] leading-relaxed">
          Have a question about sizing, shipping timelines, or product care? Send us an email below.
          Expected response time: {SITE_CONFIG.responseTime}.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 rounded-[26px] border border-[#E6E1D6] bg-[#FAF7F0] p-6 sm:p-8 space-y-5"
        >
          <div>
            <label htmlFor="contact-name" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
              Your name <span className="text-[#B3362B]">*</span>
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full min-h-[46px] px-4 rounded-xl border bg-[#FFFFFF] text-[16px] ${
                errors.name ? 'border-[#B3362B]' : 'border-[#C9C3B5]'
              }`}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <p className="mt-1 text-[13px] text-[#B3362B]">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
              Email address <span className="text-[#B3362B]">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full min-h-[46px] px-4 rounded-xl border bg-[#FFFFFF] text-[16px] ${
                errors.email ? 'border-[#B3362B]' : 'border-[#C9C3B5]'
              }`}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <p className="mt-1 text-[13px] text-[#B3362B]">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full min-h-[46px] px-4 rounded-xl border border-[#C9C3B5] bg-[#FFFFFF] text-[16px]"
            >
              <option>General enquiry</option>
              <option>Product sizing or care</option>
              <option>Shipping &amp; customs</option>
              <option>Returns &amp; refunds</option>
              <option>Restock interest</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-[14px] font-semibold text-[#111111] mb-1.5">
              Message <span className="text-[#B3362B]">*</span>
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`w-full p-4 rounded-xl border bg-[#FFFFFF] text-[16px] resize-y ${
                errors.message ? 'border-[#B3362B]' : 'border-[#C9C3B5]'
              }`}
              aria-invalid={Boolean(errors.message)}
            />
            {errors.message && <p className="mt-1 text-[13px] text-[#B3362B]">{errors.message}</p>}
          </div>

          <button
            type="submit"
            className="min-h-[48px] px-6 py-3 rounded-full bg-[#111111] text-white font-semibold text-[16px] hover:bg-[#222222] transition-colors cursor-pointer"
          >
            Prepare email
          </button>

          {mailtoHref && (
            <div
              role="status"
              className="rounded-[18px] border border-[#111111]/15 bg-[#D4F0FF] p-4 text-[15px] text-[#111111] space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#FFE500] inline-flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 text-[#111111]" aria-hidden="true" />
                </span>
                <p>
                  Your message is ready to send via your email app. Because this static site does
                  not store enquiries on a backend yet, clicking the button below opens a pre-filled
                  email to {SITE_CONFIG.contactFormEmailTarget}.
                </p>
              </div>
              <a
                href={mailtoHref}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#111111] text-white font-semibold text-[14px] inline-flex items-center gap-2 hover:bg-[#222222] transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Open in email app</span>
              </a>
            </div>
          )}
        </form>

        <aside className="lg:col-span-5 rounded-[26px] border border-[#E6E1D6] bg-[#F4EEE1] p-6 sm:p-8 space-y-5 text-[15px]">
          <h2 className="font-display text-[25px] font-semibold text-[#111111]">Business details</h2>
          <dl className="space-y-4">
            <div>
              <dt className="font-semibold text-[#111111]">Business name</dt>
              <dd className="mt-0.5 text-[#55585C]">{SITE_CONFIG.legalName}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#111111]">Support email</dt>
              <dd className="mt-0.5">
                <a
                  href={`mailto:${SITE_CONFIG.contactFormEmailTarget}`}
                  className="text-[#111111] font-medium underline decoration-[#FFA21A] decoration-2 underline-offset-4 break-words"
                >
                  {SITE_CONFIG.supportEmail}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#111111]">Phone</dt>
              <dd className="mt-0.5 text-[#55585C]">{SITE_CONFIG.phone}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#111111]">Address</dt>
              <dd className="mt-0.5 text-[#55585C]">{SITE_CONFIG.businessAddress}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#111111]">Support hours</dt>
              <dd className="mt-0.5 text-[#55585C]">{SITE_CONFIG.supportHours}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#111111]">Response time</dt>
              <dd className="mt-0.5 text-[#55585C]">{SITE_CONFIG.responseTime}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
