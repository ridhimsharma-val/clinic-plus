import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CLINIC_PROFILE, DENTAL_SERVICES } from '../../data/clinic';

export interface FooterProps {
  onNavigate: (selector: string) => void;
}

const CLINIC_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Technology', href: '#technology' },
  { label: 'Results', href: '#results' },
  { label: 'Doctors', href: '#team' },
  { label: 'FAQs', href: '#plans-faq' },
  { label: 'Book Visit', href: '#book' },
] as const;

export function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setEmailError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      id="footer"
      className="relative z-20 bg-white border-t border-[var(--border-subtle)] pt-12 sm:pt-16 pb-8 sm:pb-10 px-6 lg:px-14"
    >
      <div className="max-w-[1280px] mx-auto grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-9 lg:gap-10 pb-10 border-b border-[var(--border-subtle)]">
        {/* Brand Column */}
        <div className="col-span-2 lg:col-span-4">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#hero');
            }}
            className="inline-flex items-center gap-2.5 rounded-lg py-1"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M7.5 3.5C5.1 3.5 3.5 5.4 3.5 8.1c0 2.1.8 4 1.6 6 .7 1.7 1.3 3.5 1.6 5.5.2 1.1.9 1.9 1.8 1.9.8 0 1.4-.7 1.7-1.9.3-1.3.9-3.1 1.8-3.1s1.5 1.8 1.8 3.1c.3 1.2.9 1.9 1.7 1.9.9 0 1.6-.8 1.8-1.9.3-2 .9-3.8 1.6-5.5.8-2 1.6-3.9 1.6-6 0-2.7-1.6-4.6-4-4.6-1.4 0-2.5.5-3.4 1.2-.7.5-1.5.5-2.2 0-.9-.7-2-1.2-3.4-1.2Z"
                stroke="#5B73F5"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display font-bold text-[19px] tracking-[-0.025em] text-[var(--ink-primary)]">
              Alba Dental
            </span>
          </a>

          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] max-w-xs">
            Specialist-led cosmetic, restorative, and implant dentistry guided by 3D digital scans
            and calm clinical care.
          </p>

          <form noValidate onSubmit={handleSubscribe} className="mt-5 max-w-sm">
            {subscribed ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-ice)] border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--accent-hover)]">
                <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" />
                <span>Subscribed — thanks!</span>
              </div>
            ) : (
              <div>
                <div className="relative flex items-center bg-[#F8F9FF] border border-[var(--border-subtle)] focus-within:border-[var(--accent)] focus-within:bg-white focus-within:ring-2 focus-within:ring-[var(--accent)]/15 rounded-full p-1 pl-4 max-w-sm transition-colors">
                  <label htmlFor="footer-updates-email" className="sr-only">
                    Email for dental care updates
                  </label>
                  <input
                    id="footer-updates-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder="Email for dental care updates"
                    className="w-full bg-transparent text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none pr-2"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to dental care updates"
                    className="w-9 h-9 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white flex items-center justify-center shrink-0 transition-colors active:scale-[0.97] cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                {emailError && <p className="mt-1.5 pl-2 text-xs text-rose-600">{emailError}</p>}
              </div>
            )}
          </form>
        </div>

        {/* Treatments */}
        <div className="col-span-1 lg:col-span-3">
          <h3 className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-3.5">
            Treatments
          </h3>
          <ul className="space-y-2.5 text-[14px] text-[var(--ink-secondary)]">
            {DENTAL_SERVICES.map((service) => (
              <li key={service.id}>
                <a
                  href="#services"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#services');
                  }}
                  className="hover:text-[var(--ink-primary)] transition-colors"
                >
                  {service.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Clinic Links */}
        <div className="col-span-1 lg:col-span-2">
          <h3 className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-3.5">
            Clinic
          </h3>
          <ul className="space-y-2.5 text-[14px] text-[var(--ink-secondary)]">
            {CLINIC_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href);
                  }}
                  className="hover:text-[var(--ink-primary)] transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact & Hours */}
        <div className="col-span-2 lg:col-span-3 max-lg:bg-[#F8F9FF] max-lg:border max-lg:border-[var(--border-subtle)] max-lg:rounded-2xl max-lg:p-5">
          <h3 className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-3.5">
            Contact &amp; Hours
          </h3>
          <div className="space-y-2.5 text-[13.5px] text-[var(--ink-secondary)]">
            <p>{CLINIC_PROFILE.address}</p>
            <p>
              <a
                href={`tel:${CLINIC_PROFILE.phone.replace(/[^+\d]/g, '')}`}
                className="hover:text-[var(--ink-primary)] tabular-nums transition-colors"
              >
                {CLINIC_PROFILE.phone}
              </a>
            </p>
            <p>
              <a
                href={`mailto:${CLINIC_PROFILE.email}`}
                className="hover:text-[var(--ink-primary)] transition-colors"
              >
                {CLINIC_PROFILE.email}
              </a>
            </p>
            <div className="pt-2 text-xs text-[var(--ink-muted)] tabular-nums space-y-1">
              {CLINIC_PROFILE.hours.map((entry) => (
                <p key={entry.days}>
                  {entry.days}: {entry.hours}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[var(--ink-muted)] text-center sm:text-left">
        <p>© 2026 Alba Dental Studio. All rights reserved.</p>
        <p>Prototype showcase — sample clinic details.</p>
      </div>
    </footer>
  );
}

export default Footer;
