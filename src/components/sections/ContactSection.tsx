"use client";

import { useState, FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  MapPin,
  Phone,
  MessageCircle,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { COMPANY_INFO, getWhatsAppContactUrl } from "@/config/company";
import { validateIndianMobile } from "@/lib/validation/estimate";

export function ContactSection() {
  const shouldReduceMotion = useReducedMotion();
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);

    const phoneCheck = validateIndianMobile(mobileNumber);
    if (!phoneCheck.valid) {
      setStatus({
        type: "error",
        text: phoneCheck.message || "Please enter a valid mobile number.",
      });
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          websiteHoneypot: honeypot,
          fullName,
          mobileNumber: phoneCheck.normalized,
          email,
          subject,
          message,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          text:
            data.error ||
            "Could not submit your enquiry. Please call or WhatsApp us directly.",
        });
      } else {
        setStatus({
          type: "success",
          text: "Thank you. Your enquiry has been recorded and our team will reach out shortly.",
        });
        setFullName("");
        setMobileNumber("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error while sending your enquiry. Please try again or call us directly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="overflow-hidden border-t border-white/10 bg-[#1B1D1B] py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Contact Details */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7B927B]">
              Contact & Registered Office
            </p>
            <h2 className="mt-4 font-serif text-3xl font-normal leading-[1.15] text-white sm:text-5xl">
              Speak with our engineering team.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#B5B8B2]">
              Reach out for residential or commercial construction, architectural
              planning, surveying, or material supply enquiries.
            </p>

            <div className="mt-8 space-y-6 rounded-3xl glass-dark p-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#DCE5D9]">
                  {COMPANY_INFO.legalName}
                </p>
                <div className="mt-3 flex items-start gap-3 text-sm leading-relaxed text-white/85">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7B927B]" />
                  <span>
                    {COMPANY_INFO.address.line1}
                    <br />
                    {COMPANY_INFO.address.line2}
                    <br />
                    {COMPANY_INFO.address.city}, {COMPANY_INFO.address.state} –{" "}
                    {COMPANY_INFO.address.postalCode}
                  </span>
                </div>
                <a
                  href={COMPANY_INFO.address.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#DCE5D9] underline underline-offset-4 hover:text-white"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="border-t border-white/10 pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A8D88]">
                  Direct Phone & WhatsApp
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {COMPANY_INFO.phones.map((phone) => (
                    <a
                      key={phone.raw}
                      href={`tel:+91${phone.raw}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101110] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#101110]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#7B927B]" />
                      <span>{phone.raw}</span>
                    </a>
                  ))}
                </div>

                <div className="mt-3">
                  <a
                    href={getWhatsAppContactUrl(
                      "Hello HUTECO Infrastructure Development Private Limited, I would like to discuss a construction / architectural requirement."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#101110] transition-colors hover:bg-[#DCE5D9]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#5B705B]" />
                    <span>Message on WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="border-t border-white/10 pt-5 text-xs text-[#8A8D88]">
                <p>GSTIN: {COMPANY_INFO.gstin}</p>
                <p className="mt-1">CIN: {COMPANY_INFO.cin}</p>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-white/12 bg-[#232623] p-7 sm:p-10"
            >
              <h3 className="font-serif text-2xl font-normal text-white">
                Send an Enquiry
              </h3>
              <p className="mt-1.5 text-sm text-[#B5B8B2]">
                Share your project location and requirement. Our team responds
                via phone or WhatsApp.
              </p>

              {/* Honeypot field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#B5B8B2]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="mt-2 w-full rounded-xl border border-white/15 bg-[#101110] px-4 py-3 text-sm text-white placeholder-[#8A8D88] outline-none transition-colors focus:border-[#7B927B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#B5B8B2]">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="mt-2 w-full rounded-xl border border-white/15 bg-[#101110] px-4 py-3 text-sm text-white placeholder-[#8A8D88] outline-none transition-colors focus:border-[#7B927B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#B5B8B2]">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-xl border border-white/15 bg-[#101110] px-4 py-3 text-sm text-white placeholder-[#8A8D88] outline-none transition-colors focus:border-[#7B927B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#B5B8B2]">
                    Subject (Optional)
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Residential build, renovation, survey..."
                    className="mt-2 w-full rounded-xl border border-white/15 bg-[#101110] px-4 py-3 text-sm text-white placeholder-[#8A8D88] outline-none transition-colors focus:border-[#7B927B]"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label className="block text-xs font-medium uppercase tracking-wider text-[#B5B8B2]">
                  Project Details / Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your site location, approximate area, and timeline..."
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#101110] px-4 py-3 text-sm text-white placeholder-[#8A8D88] outline-none transition-colors focus:border-[#7B927B]"
                />
              </div>

              {status && (
                <div
                  className={`mt-5 flex items-start gap-2.5 rounded-xl p-4 text-sm ${
                    status.type === "success"
                      ? "bg-[#DCE5D9] text-[#101110]"
                      : "border border-red-400/40 bg-red-950/60 text-red-100"
                  }`}
                >
                  {status.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5B705B]" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  )}
                  <span>{status.text}</span>
                </div>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#101110] transition-colors hover:bg-[#DCE5D9] disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{submitting ? "Sending..." : "Submit Enquiry"}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
