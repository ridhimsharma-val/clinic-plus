import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  X,
} from 'lucide-react';
import { CLINIC_PROFILE, DENTAL_SERVICES, DENTAL_SPECIALISTS } from '../../data/clinic';
import { SectionLabel } from '../ui/SectionLabel';

interface ClinicOpenStatus {
  isOpen: boolean;
  label: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function getKolkataOpenStatus(now: Date = new Date()): ClinicOpenStatus {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '9';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '0';

  const day = WEEKDAY_MAP[weekdayStr] ?? 1;
  const hour = Number.parseInt(hourStr, 10) % 24;
  const minute = Number.parseInt(minuteStr, 10);
  const mins = hour * 60 + minute;

  if (day === 0) {
    if (mins >= 600 && mins < 840) {
      return { isOpen: true, label: 'Open Now · Closes 2:00 PM' };
    }
    if (mins < 600) {
      return { isOpen: false, label: 'Closed · Opens 10:00 AM Sun' };
    }
    return { isOpen: false, label: 'Closed · Opens 9:00 AM Mon' };
  }

  if (mins >= 540 && mins < 1200) {
    return { isOpen: true, label: 'Open Now · Closes 8:00 PM' };
  }
  if (mins < 540) {
    return { isOpen: false, label: 'Closed · Opens 9:00 AM Today' };
  }
  if (day === 6) {
    return { isOpen: false, label: 'Closed · Opens 10:00 AM Sun' };
  }
  return { isOpen: false, label: 'Closed · Opens Tomorrow 9:00 AM' };
}

export interface BookingSectionProps {
  selectedTreatment: string;
  selectedDoctor: string;
  onClearPreselect?: () => void;
}

const TIME_SLOTS = [
  { label: 'Morning', range: '9–12', value: 'Morning 9–12' },
  { label: 'Afternoon', range: '12–4', value: 'Afternoon 12–4' },
  { label: 'Evening', range: '4–8', value: 'Evening 4–8' },
] as const;
type TimeSlot = (typeof TIME_SLOTS)[number]['value'];

const TREATMENT_OPTIONS = [
  'General Checkup / Consultation',
  ...DENTAL_SERVICES.map((service) => service.title),
  'Alba Smile Care Plan — Individual',
  'Alba Smile Care Plan — Family',
];

function normalizeTreatmentOption(value: string): string {
  if (!value) return 'General Checkup / Consultation';
  if (value === 'Alba Smile Care Plan') return 'Alba Smile Care Plan — Individual';
  return value;
}

const SPECIALIST_OPTIONS = [
  'First Available Specialist',
  ...DENTAL_SPECIALISTS.map((doc) => doc.name),
];

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
}

interface SubmittedBooking {
  fullName: string;
  phone: string;
  email: string;
  treatment: string;
  doctor: string;
  date: string;
  timeSlot: TimeSlot;
  notes: string;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeTelHref(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

export function BookingSection({
  selectedTreatment,
  selectedDoctor,
  onClearPreselect,
}: BookingSectionProps) {
  const [prevTreatmentProp, setPrevTreatmentProp] = useState(selectedTreatment);
  const [prevDoctorProp, setPrevDoctorProp] = useState(selectedDoctor);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [treatment, setTreatment] = useState(normalizeTreatmentOption(selectedTreatment));
  const [doctor, setDoctor] = useState(selectedDoctor || 'First Available Specialist');
  const [preferredDate, setPreferredDate] = useState('');
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('Morning 9–12');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState<SubmittedBooking | null>(null);
  const [openStatus, setOpenStatus] = useState<ClinicOpenStatus>(() => getKolkataOpenStatus());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setOpenStatus(getKolkataOpenStatus());
    }, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  // Sync incoming pre-selection props cleanly during render without useEffect cascading renders
  if (selectedTreatment !== prevTreatmentProp) {
    setPrevTreatmentProp(selectedTreatment);
    if (selectedTreatment) {
      setTreatment(normalizeTreatmentOption(selectedTreatment));
      setSubmitted(null);
    }
  }
  if (selectedDoctor !== prevDoctorProp) {
    setPrevDoctorProp(selectedDoctor);
    if (selectedDoctor) {
      setDoctor(selectedDoctor);
      setSubmitted(null);
    }
  }

  const todayIso = getTodayIso();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const digitCount = trimmedPhone.replace(/\D/g, '').length;
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (digitCount < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitted({
      fullName: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      treatment,
      doctor,
      date: preferredDate || 'Next Available Slot',
      timeSlot,
      notes: notes.trim(),
    });
  };

  const handleReset = () => {
    setSubmitted(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setPreferredDate('');
    setTimeSlot('Morning 9–12');
    setNotes('');
    setErrors({});
  };

  const hasPreselectChip = Boolean(selectedTreatment || selectedDoctor);

  return (
    <section
      id="book"
      className="relative z-20 bg-[var(--bg-ice)] border-t border-[var(--border-subtle)] pt-20 sm:pt-24 lg:pt-28 pb-16 lg:pb-20 px-6 lg:px-14"
    >
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left — Clinic Info & Emergency Card */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <SectionLabel>Book a Visit</SectionLabel>
            <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.65rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[var(--ink-primary)] mt-4">
              Ready for a Calmer Dental Visit?
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
              Pick a preferred window below or call our reception desk directly. Every new visit
              starts with an unhurried consultation and transparent written plan.
            </p>
          </div>

          <div className="space-y-4 pt-6 border-t border-[var(--border-subtle)] text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0 mt-1" />
              <div>
                <p className="font-medium text-[var(--ink-primary)]">Clinic Address</p>
                <p className="text-[var(--ink-secondary)] mt-0.5">{CLINIC_PROFILE.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[var(--accent)] shrink-0 mt-1" />
              <div>
                <p className="font-medium text-[var(--ink-primary)]">Appointments Desk</p>
                <a
                  href={sanitizeTelHref(CLINIC_PROFILE.phone)}
                  className="text-[var(--ink-secondary)] hover:text-[var(--accent)] tabular-nums transition-colors mt-0.5 inline-block"
                >
                  {CLINIC_PROFILE.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[var(--accent)] shrink-0 mt-1" />
              <div>
                <p className="font-medium text-[var(--ink-primary)]">Email</p>
                <a
                  href={`mailto:${CLINIC_PROFILE.email}`}
                  className="text-[var(--ink-secondary)] hover:text-[var(--accent)] transition-colors mt-0.5 inline-block"
                >
                  {CLINIC_PROFILE.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[var(--accent)] shrink-0 mt-1" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="font-medium text-[var(--ink-primary)]">Clinic Hours</p>
                  <span
                    data-ist-status
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[var(--border-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-primary)] tabular-nums"
                  >
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        openStatus.isOpen
                          ? 'bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.2)] motion-safe:animate-pulse'
                          : 'bg-slate-400'
                      }`}
                    />
                    <span>{openStatus.label}</span>
                  </span>
                </div>
                <p className="text-[var(--ink-secondary)] tabular-nums mt-1">
                  {CLINIC_PROFILE.hours[0].days}: {CLINIC_PROFILE.hours[0].hours} ·{' '}
                  {CLINIC_PROFILE.hours[1].days}: {CLINIC_PROFILE.hours[1].hours}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[var(--accent)]/25 rounded-[22px] p-6">
            <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[var(--accent)]">
              Same-Day Emergency Slots
            </span>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
              Sudden toothache, swelling, or chipped tooth? Call our urgent line for priority
              triage.
            </p>
            <a
              href={sanitizeTelHref(CLINIC_PROFILE.emergencyPhone)}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)] hover:text-[var(--accent)] tabular-nums transition-colors"
            >
              <Phone className="w-4 h-4 text-[var(--accent)]" />
              <span>{CLINIC_PROFILE.emergencyPhone}</span>
            </a>
          </div>

          {/* Minimal Stylized Periwinkle Neighborhood Map Card */}
          <div className="bg-[#EEF2FF] border border-[var(--border-subtle)] rounded-[22px] p-4 overflow-hidden">
            <div className="relative rounded-[16px] bg-gradient-to-br from-[#F7F9FF] to-[#E5EBFF] border border-[#5B73F5]/10 overflow-hidden">
              <svg
                viewBox="0 0 360 132"
                fill="none"
                aria-hidden="true"
                className="w-full h-[126px] block"
              >
                <defs>
                  <radialGradient id="mapPinHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(91, 115, 245, 0.24)" />
                    <stop offset="100%" stopColor="rgba(91, 115, 245, 0)" />
                  </radialGradient>
                </defs>
                <rect x="28" y="20" width="76" height="40" rx="8" fill="#FFFFFF" fillOpacity="0.6" />
                <rect x="122" y="18" width="96" height="42" rx="8" fill="#FFFFFF" fillOpacity="0.52" />
                <rect x="238" y="24" width="92" height="36" rx="8" fill="#FFFFFF" fillOpacity="0.6" />
                <rect x="40" y="76" width="84" height="38" rx="8" fill="#FFFFFF" fillOpacity="0.5" />
                <rect x="228" y="76" width="96" height="38" rx="8" fill="#FFFFFF" fillOpacity="0.55" />

                <path d="M0 68 H360" stroke="#CBD6FA" strokeWidth="7" />
                <path d="M0 68 H360" stroke="#FFFFFF" strokeWidth="3.5" />
                <path d="M114 0 V132" stroke="#CBD6FA" strokeWidth="6" />
                <path d="M114 0 V132" stroke="#FFFFFF" strokeWidth="3" />
                <path d="M228 0 V132" stroke="#D5DFFA" strokeWidth="4.5" />
                <path d="M228 0 V132" stroke="#FFFFFF" strokeWidth="2.2" />

                <circle cx="174" cy="68" r="28" fill="url(#mapPinHalo)" />
              </svg>

              <div className="pointer-events-none absolute left-[48%] top-[51%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-2">
                <span className="relative flex items-center justify-center w-4 h-4">
                  <span className="absolute w-5 h-5 rounded-full bg-[var(--accent)]/35 motion-safe:animate-ping motion-reduce:hidden" />
                  <span className="relative w-3 h-3 rounded-full bg-[var(--accent)] border-2 border-white shadow-sm" />
                </span>
                <span className="bg-white/95 backdrop-blur-xs border border-[var(--border-subtle)] rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-[var(--ink-primary)] shadow-xs whitespace-nowrap">
                  Alba Dental · Sector 4
                </span>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="text-xs text-[var(--ink-secondary)]">{CLINIC_PROFILE.address}</p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${CLINIC_PROFILE.name}, ${CLINIC_PROFILE.address}`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors shrink-0"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Right — Interactive Appointment Form */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-[var(--border-subtle)] rounded-[28px] p-7 sm:p-9 lg:p-10 shadow-[0_24px_60px_-30px_rgba(14,21,37,0.08)]">
            {submitted ? (
              <div className="py-4">
                <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>

                <h3 className="mt-5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)]">
                  Appointment Request Received
                </h3>
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                  Clinic desk confirms exact slot by phone within 2 business hours.
                </p>

                <dl className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[var(--border-subtle)] text-sm">
                  <div>
                    <dt className="text-xs font-mono-tech uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                      Patient Name
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--ink-primary)]">
                      {submitted.fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono-tech uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                      Phone
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--ink-primary)] tabular-nums">
                      {submitted.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono-tech uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                      Treatment
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--ink-primary)]">
                      {submitted.treatment}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono-tech uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                      Specialist
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--ink-primary)]">
                      {submitted.doctor}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono-tech uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                      Preferred Date
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--ink-primary)] tabular-nums">
                      {submitted.date}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-mono-tech uppercase tracking-[0.1em] text-[var(--ink-muted)]">
                      Time Slot
                    </dt>
                    <dd className="mt-1 font-medium text-[var(--ink-primary)] tabular-nums">
                      {submitted.timeSlot}
                    </dd>
                  </div>
                </dl>

                <div className="mt-8 pt-6 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-ice)] hover:bg-[var(--accent-soft)] px-5 py-2.5 text-sm font-medium text-[var(--ink-primary)] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 text-[var(--accent)]" />
                    <span>Book Another Visit</span>
                  </button>
                </div>
              </div>
            ) : (
              <form noValidate onSubmit={handleSubmit} className="space-y-5">
                {hasPreselectChip && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--bg-ice)] border border-[var(--accent)]/20 px-4 py-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2 text-[var(--ink-secondary)]">
                      <span className="font-mono-tech uppercase tracking-[0.1em] text-[var(--accent-hover)]">
                        Pre-selected:
                      </span>
                      {selectedTreatment && (
                        <strong className="font-semibold text-[var(--ink-primary)]">
                          {selectedTreatment}
                        </strong>
                      )}
                      {selectedTreatment && selectedDoctor && <span>·</span>}
                      {selectedDoctor && (
                        <strong className="font-semibold text-[var(--ink-primary)]">
                          {selectedDoctor}
                        </strong>
                      )}
                    </div>

                    {onClearPreselect && (
                      <button
                        type="button"
                        aria-label="Clear pre-selected booking options"
                        onClick={() => {
                          onClearPreselect();
                          setTreatment('General Checkup / Consultation');
                          setDoctor('First Available Specialist');
                        }}
                        className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Dismiss</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
                    >
                      Full Name <span className="text-[var(--accent)]">*</span>
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="Aarav Sharma"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFBFD] px-4 py-3 text-[14.5px] text-[var(--ink-primary)] focus:bg-white focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15 transition-colors"
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs text-rose-600">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
                    >
                      Phone Number <span className="text-[var(--accent)]">*</span>
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="+91 98100 00000"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFBFD] px-4 py-3 text-[14.5px] text-[var(--ink-primary)] tabular-nums focus:bg-white focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15 transition-colors"
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-rose-600">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-email"
                    className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
                  >
                    Email Address <span className="text-[var(--ink-muted)]">(optional)</span>
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFBFD] px-4 py-3 text-[14.5px] text-[var(--ink-primary)] focus:bg-white focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15 transition-colors"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-treatment"
                      className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
                    >
                      Treatment
                    </label>
                    <select
                      id="booking-treatment"
                      value={treatment}
                      onChange={(e) => setTreatment(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFBFD] px-4 py-3 text-[14.5px] text-[var(--ink-primary)] focus:bg-white focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15 transition-colors"
                    >
                      {TREATMENT_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-doctor"
                      className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
                    >
                      Preferred Specialist
                    </label>
                    <select
                      id="booking-doctor"
                      value={doctor}
                      onChange={(e) => setDoctor(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFBFD] px-4 py-3 text-[14.5px] text-[var(--ink-primary)] focus:bg-white focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15 transition-colors"
                    >
                      {SPECIALIST_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={todayIso}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFBFD] px-4 py-3 text-[14.5px] text-[var(--ink-primary)] tabular-nums focus:bg-white focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15 transition-colors"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                      Preferred Time Slot
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {TIME_SLOTS.map((slot) => {
                        const isSelected = timeSlot === slot.value;
                        return (
                          <button
                            key={slot.value}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setTimeSlot(slot.value)}
                            className={`rounded-xl py-2.5 px-2 text-center flex flex-col items-center justify-center whitespace-nowrap transition-colors cursor-pointer border ${
                              isSelected
                                ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                                : 'bg-[#FAFBFD] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent)]/40 hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            <span className="text-[12px] font-semibold leading-tight">
                              {slot.label}
                            </span>
                            <span
                              className={`text-[11px] tabular-nums leading-tight mt-0.5 ${
                                isSelected ? 'text-white/85' : 'text-[var(--ink-muted)]'
                              }`}
                            >
                              {slot.range}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
                  >
                    Notes or Concerns <span className="text-[var(--ink-muted)]">(optional)</span>
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share any sensitivity, preferences, or questions for your specialist."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFBFD] px-4 py-3 text-[14.5px] text-[var(--ink-primary)] focus:bg-white focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/15 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white rounded-full py-3.5 px-6 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.985] cursor-pointer"
                >
                  <span>Request Appointment</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default BookingSection;
