export interface ClinicHoursEntry {
  days: string;
  hours: string;
}

export interface ClinicProfile {
  name: string;
  phone: string;
  emergencyPhone: string;
  email: string;
  address: string;
  hours: ClinicHoursEntry[];
}

export interface TrustStat {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface DentalService {
  index: string;
  id: string;
  title: string;
  startingPrice: string;
  duration: string;
  summary: string;
  procedureSteps: string[];
  comfortNote: string;
  benefits: string[];
}

export interface TechnologyHighlight {
  index: string;
  id: string;
  title: string;
  tagline: string;
  specLabel: string;
  summary: string;
  description: string;
  patientBenefit: string;
  specChips: string[];
  image?: string;
}

export interface JourneyStep {
  step: string;
  id: string;
  title: string;
  duration: string;
  description: string;
  expectNote: string;
}

export interface SmileCase {
  id: string;
  treatment: 'Veneers' | 'Laser Whitening' | 'Clear Aligners';
  title: string;
  timeline: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  beforeAlt: string;
  afterAlt: string;
  treatmentNotes: string;
}

export interface DentalSpecialist {
  id: string;
  name: string;
  specialty: string;
  credentials: string;
  experienceYears: number;
  languages: string[];
  bio: string;
  portraitUrl: string;
}

export interface PatientReview {
  id: string;
  patientName: string;
  rating: number;
  treatment: string;
  dateLabel: string;
  quote: string;
}

export interface PreventiveCarePlan {
  name: string;
  price: string;
  billingCycle: string;
  tagline: string;
  inclusions: string[];
  familyAddOn: {
    label: string;
    price: string;
    detail: string;
  };
}

export interface ClinicFaq {
  id: string;
  topic: string;
  question: string;
  answer: string;
}

export const CLINIC_PROFILE: ClinicProfile = {
  name: 'Alba Dental',
  phone: '+91 98100 42180',
  emergencyPhone: '+91 98100 42199',
  email: 'care@albadental.in',
  address: '18 Park Avenue, Sector 4, Civic Enclave',
  hours: [
    { days: 'Mon–Sat', hours: '9:00 AM – 8:00 PM' },
    { days: 'Sun', hours: '10:00 AM – 2:00 PM' },
  ],
};

export const TRUST_STATS: TrustStat[] = [
  {
    id: 'satisfaction',
    value: '98%',
    label: 'Patient Satisfaction',
    detail: 'Based on post-visit comfort and clarity surveys',
  },
  {
    id: 'smiles',
    value: '4,200+',
    label: 'Smiles Restored',
    detail: 'Cosmetic, restorative, and implant rehabilitations completed',
  },
  {
    id: 'rating',
    value: '4.9★',
    label: 'Verified Rating',
    detail: 'Across 640+ verified patient clinic reviews',
  },
  {
    id: 'experience',
    value: '14+',
    label: 'Years Experience',
    detail: 'Specialist-led clinical excellence in Sector 4',
  },
];

export const DENTAL_SERVICES: DentalService[] = [
  {
    index: '01',
    id: 'preventive-cleaning',
    title: 'Preventive & Cleaning',
    startingPrice: 'from ₹1,500',
    duration: '40 min',
    summary:
      'Gentle ultrasonic scaling, Airflow biofilm removal, and high-resolution digital cavity screening to protect natural enamel.',
    procedureSteps: [
      'Full intraoral camera tour and gum health charting',
      'Low-vibration ultrasonic tartar removal with warm water irrigation',
      'Erythritol Airflow polishing to lift coffee and tea staining',
      'Remineralising fluoride varnish and tailored home-care guidance',
    ],
    comfortNote:
      'Warm-water piezo tips and topical desensitising gel eliminate cold-water sensitivity during cleaning.',
    benefits: [
      'Prevents silent gum inflammation and early decay',
      'Removes surface stains without abrasive paste',
      'Includes digital bitewing check when clinically indicated',
    ],
  },
  {
    index: '02',
    id: 'root-canal-therapy',
    title: 'Root Canal Therapy',
    startingPrice: 'from ₹6,500',
    duration: '60–75 min',
    summary:
      'Microscope-assisted single-sitting endodontic therapy designed to save infected teeth comfortably and predictably.',
    procedureSteps: [
      'Digital RVG radiograph and 3D canal curvature mapping',
      'Buffered computer-guided local anaesthesia for complete numbness',
      'Microscope-guided cleaning and ultrasonic canal disinfection',
      'Bioceramic 3D obturation and protective core build-up',
    ],
    comfortNote:
      'Buffered micro-delivery anaesthesia plus rubber-dam isolation keep the procedure calm and virtually painless.',
    benefits: [
      'Preserves your natural tooth structure and bite alignment',
      '95%+ single-visit completion using rotary nickel-titanium files',
      'High-magnification optics locate hidden accessory canals',
    ],
  },
  {
    index: '03',
    id: 'dental-implants',
    title: 'Dental Implants',
    startingPrice: 'from ₹32,000',
    duration: '45–60 min placement',
    summary:
      'CBCT-guided titanium and zirconia implants paired with custom-milled ceramic crowns that match neighbouring enamel.',
    procedureSteps: [
      '3D CBCT bone density scan and digital prosthetic planning',
      'Keyhole placement using a 3D-printed surgical guide',
      'Osseointegration healing period with a discreet provisional tooth',
      'Final 5-axis CAD/CAM custom abutment and layered zirconia crown',
    ],
    comfortNote:
      'Keyhole 3D-guided placement avoids large incisions and sutures, reducing post-visit swelling dramatically.',
    benefits: [
      'Prevents jawbone resorption after tooth loss',
      'Independent support without grinding adjacent healthy teeth',
      'Engineered for decades of natural biting force',
    ],
  },
  {
    index: '04',
    id: 'laser-whitening',
    title: 'Laser Whitening',
    startingPrice: 'from ₹12,000',
    duration: '50 min',
    summary:
      'Enamel-safe in-clinic photo-activated whitening that lifts deep discolouration by up to 6 shades in one visit.',
    procedureSteps: [
      'Digital shade calibration and pre-treatment enamel check',
      'Precision gingival barrier placement to shield soft tissues',
      'Three 12-minute pH-neutral whitening cycles with cool LED/laser light',
      'Nano-hydroxyapatite serum application to seal enamel tubules',
    ],
    comfortNote:
      'Cool-spectrum activation and potassium-nitrate desensitiser prevent post-whitening zings.',
    benefits: [
      'Immediate, uniform brightening up to 6 Vita shades',
      'pH-balanced gel preserves enamel micro-hardness',
      'Includes custom take-home touch-up trays for long-term maintenance',
    ],
  },
  {
    index: '05',
    id: 'clear-aligners',
    title: 'Clear Aligners',
    startingPrice: 'from ₹85,000',
    duration: '6–14 months',
    summary:
      'Discreet, BPA-free medical-grade aligner trays engineered from 3D digital scans for predictable orthodontic movement.',
    procedureSteps: [
      'Radiation-free 3D intraoral scan — zero messy putty impressions',
      'Interactive 3D smile simulation showing week-by-week tooth movement',
      'Custom precision-trimmed aligner series with minimal enamel-coloured attachments',
      'Progress scans every 6–8 weeks plus Vivera-grade night retainers',
    ],
    comfortNote:
      'Laser-trimmed scalloped edges sit smoothly below the gumline without irritating cheeks or tongue.',
    benefits: [
      'Virtually invisible during meetings, events, and photographs',
      'Removable for normal brushing, flossing, and meals',
      'Preview your projected final alignment before starting',
    ],
  },
  {
    index: '06',
    id: 'porcelain-veneers',
    title: 'Porcelain Veneers',
    startingPrice: 'from ₹18,000/tooth',
    duration: '2 visits (7 days)',
    summary:
      'Ultra-thin hand-layered lithium disilicate veneers crafted to refine tooth proportions, chips, gaps, and lifelong shade.',
    procedureSteps: [
      'Digital Smile Design facial analysis and trial mock-up preview in your mouth',
      'Minimally invasive enamel polishing (0.3–0.5 mm) under magnification',
      'Digital optical scan sent to our master ceramist + aesthetic temporaries',
      'Adhesive bonding under isolation for seamless natural translucency',
    ],
    comfortNote:
      'Minimal-prep protocols preserve healthy enamel, and you test-drive the shape with a reversible mock-up first.',
    benefits: [
      'Stain-resistant porcelain maintains brilliance against coffee and wine',
      'Custom surface micro-texture mimics natural enamel light reflection',
      'Corrects spacing, worn edges, and intrinsic stains simultaneously',
    ],
  },
];

export const TECHNOLOGY_HIGHLIGHTS: TechnologyHighlight[] = [
  {
    index: '01',
    id: 'cad-cam-milling',
    title: '5-Axis CAD/CAM Milling',
    tagline: 'Single-visit monolithic ceramic crowns',
    specLabel: 'MONOLITHIC CERAMIC',
    summary:
      'Digital restorations are sculpted from solid medical-grade ceramic and zirconia blocks on computer-guided 5-axis mills.',
    description:
      'Custom ceramic crowns, inlays, and veneers are sculpted directly from your 3D optical scan out of monolithic porcelain blocks—achieving micron-tight margins in one streamlined visit.',
    patientBenefit:
      'Micron-tight margins that resist bacterial leakage and deliver lifelike translucency in fewer visits.',
    specChips: ['±25 µm Fit', 'Zero Putty', 'Single-Day Ready'],
    image:
      'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
  },
  {
    index: '02',
    id: 'intraoral-scanning',
    title: '3D Intraoral Scanning',
    tagline: 'Optical 3D smile mapping in under 3 minutes',
    specLabel: '20 MICRON PRECISION',
    summary:
      'High-speed optical cameras capture 3,000 frames per second to build a full-colour 3D model of your teeth and gums in under three minutes.',
    description:
      'A sleek radiation-free optical wand captures 3,000 frames per second to render a full-colour 3D digital twin of your teeth and bite on screen—zero gag-inducing putty trays.',
    patientBenefit:
      'Zero gag-inducing impression trays, instant chairside visualisation, and exact-fit aligners or crowns.',
    specChips: ['3,000 FPS Optics', '20 µm Detail', 'Instant 3D View'],
    image:
      'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80',
  },
  {
    index: '03',
    id: 'painless-anaesthesia',
    title: 'Guided Painless Anaesthesia',
    tagline: 'Microprocessor-regulated comfort delivery',
    specLabel: 'MICRO-FLOW CONTROL',
    summary:
      'Microprocessor-regulated delivery warms and meters anaesthetic drop by drop below the pain pressure threshold.',
    description:
      'Computer-metered micro-flow delivery gently warms and administers buffered anaesthetic drop by drop below tissue pressure thresholds, removing the sudden sting.',
    patientBenefit:
      'No sudden sting or prolonged facial heaviness — ideal for needle-anxious adults and teens.',
    specChips: ['Micro-Flow Pace', 'Warmed Buffer', 'Gentle Numbing'],
    image:
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
  },
  {
    index: '04',
    id: 'class-b-sterilisation',
    title: 'Class-B Sterilisation',
    tagline: 'Hospital-grade 7-step sterile protocol',
    specLabel: '7-CYCLE AUTOCLAVE',
    summary:
      'Every instrument passes through ultrasonic enzymatic washing, individual vacuum pouching, and European Class-B vacuum autoclaving.',
    description:
      'Every dental handpiece and instrument undergoes ultrasonic enzymatic cleaning, individual indicator pouching, and 134°C European Class-B vacuum autoclaving—unsealed in front of you.',
    patientBenefit:
      'Hospital-grade infection control with sealed sterile packs opened right in front of you at every visit.',
    specChips: ['134°C Autoclave', '7-Step Cycle', 'Sealed Chairside'],
    image:
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80',
  },
];

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    step: '01',
    id: 'book-visit',
    title: 'Book Visit',
    duration: '2 min online',
    description:
      'Choose a morning, evening, or Sunday slot online or by phone with transparent upfront consultation fees.',
    expectNote: 'No referral needed; bring any past X-rays if handy.',
  },
  {
    step: '02',
    id: 'scan-consult',
    title: '3D Scan & Consult',
    duration: '30 min',
    description:
      'Meet your specialist for a calm conversation, radiation-safe diagnostics, and a 3D tour of your teeth on screen.',
    expectNote: 'Pain-free optical scan takes ~5 minutes with zero messy putty.',
  },
  {
    step: '03',
    id: 'personalised-plan',
    title: 'Personalised Plan',
    duration: 'Same day',
    description:
      'Receive a written treatment roadmap with clear timeline options, exact INR pricing, and zero-cost EMI choices.',
    expectNote: 'You receive an itemised written ₹ quote before deciding.',
  },
  {
    step: '04',
    id: 'ongoing-care',
    title: 'Ongoing Care',
    duration: 'Every 6 months',
    description:
      'Leave with comfortable follow-up support, digital records, and proactive preventive reminders to protect your results.',
    expectNote: 'Check-in message within 24 hours and automated 6-month recall.',
  },
];

export const SMILE_CASES: SmileCase[] = [
  {
    id: 'case-veneers',
    treatment: 'Veneers',
    title: '6 Upper Porcelain Veneers for Worn Incisal Edges',
    timeline: '2 Visits · 7 Days',
    beforeImageUrl:
      'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1200&q=80',
    afterImageUrl:
      'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1200&q=80',
    beforeAlt: 'Pre-treatment smile assessment showing uneven enamel wear before porcelain veneers',
    afterAlt: 'Restored balanced smile after six custom lithium disilicate porcelain veneers',
    treatmentNotes:
      'Minimally invasive 0.3 mm enamel refinement restored natural canine guidance and warm ivory translucency without sensitivity.',
  },
  {
    id: 'case-whitening',
    treatment: 'Laser Whitening',
    title: '5-Shade Enamel Brightening in a Single Session',
    timeline: '1 Visit · 50 Minutes',
    beforeImageUrl:
      'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
    afterImageUrl:
      'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=1200&q=80',
    beforeAlt: 'Dental shade evaluation before in-clinic photo-activated laser whitening',
    afterAlt: 'Bright natural enamel shade achieved after one session of cool-light laser whitening',
    treatmentNotes:
      'Airflow biofilm polish followed by three pH-neutral whitening cycles and nano-hydroxyapatite sealing lifted deep coffee staining safely.',
  },
  {
    id: 'case-aligners',
    treatment: 'Clear Aligners',
    title: 'Crowding & Midline Correction with Clear Aligners',
    timeline: '22 Trays · 8 Months',
    beforeImageUrl:
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80',
    afterImageUrl:
      'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=1200&q=80',
    beforeAlt: 'Orthodontic digital scan review prior to starting clear aligner therapy',
    afterAlt: 'Aligned symmetrical arch and balanced bite after eight months of clear aligner treatment',
    treatmentNotes:
      '3D-planned sequential expansion resolved lower arch crowding and aligned the upper midline with zero extractions.',
  },
];

export const DENTAL_SPECIALISTS: DentalSpecialist[] = [
  {
    id: 'dr-rohan-mehta',
    name: 'Dr. Rohan Mehta',
    specialty: 'Prosthodontics & Implants',
    credentials: 'MDS (Prosthodontics), Fellow ITI Implantology',
    experienceYears: 14,
    languages: ['English', 'Hindi', 'Gujarati'],
    bio: 'Leads full-arch CBCT implant planning and precision ceramic rehabilitations with a focus on biomimetic bite harmony.',
    portraitUrl:
      'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dr-ananya-nair',
    name: 'Dr. Ananya Nair',
    specialty: 'Cosmetic Dentistry',
    credentials: 'MDS (Conservative & Aesthetic Dentistry), DSD Certified',
    experienceYears: 11,
    languages: ['English', 'Hindi', 'Malayalam'],
    bio: 'Specialises in minimal-prep porcelain veneers, digital smile design, and enamel-preserving laser whitening.',
    portraitUrl:
      'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dr-kabir-malhotra',
    name: 'Dr. Kabir Malhotra',
    specialty: 'Endodontics',
    credentials: 'MDS (Endodontics), Micro-Endodontic Specialist',
    experienceYears: 10,
    languages: ['English', 'Hindi', 'Punjabi'],
    bio: 'Performs calm, microscope-guided single-sitting root canal treatments and retreatment of complex curved canals.',
    portraitUrl:
      'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dr-priya-kulkarni',
    name: 'Dr. Priya Kulkarni',
    specialty: 'Orthodontics',
    credentials: 'MDS (Orthodontics & Dentofacial Orthopaedics)',
    experienceYears: 9,
    languages: ['English', 'Hindi', 'Marathi'],
    bio: 'Designs digital clear aligner protocols and airway-friendly teen orthodontics without unnecessary extractions.',
    portraitUrl:
      'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=800&q=80',
  },
];

export const PATIENT_REVIEWS: PatientReview[] = [
  {
    id: 'review-1',
    patientName: 'Meera Krishnan',
    rating: 5,
    treatment: 'Dental Implants',
    dateLabel: 'November 2026',
    quote:
      'I put off replacing a fractured molar for two years out of fear. Dr. Rohan showed me the 3D bone scan step by step, and the guided implant felt gentler than a routine filling.',
  },
  {
    id: 'review-2',
    patientName: 'Arjun Deshmukh',
    rating: 5,
    treatment: 'Root Canal Therapy',
    dateLabel: 'October 2026',
    quote:
      'Arrived with severe toothache and walked out relieved in a single 65-minute appointment. The numbing gel and slow anaesthesia meant I genuinely felt zero pain.',
  },
  {
    id: 'review-3',
    patientName: 'Sanya Kapoor',
    rating: 5,
    treatment: 'Porcelain Veneers',
    dateLabel: 'October 2026',
    quote:
      'What stood out was testing the smile mock-up before anything was bonded. Dr. Ananya kept my veneers natural and subtle — friends say I look rested, not done.',
  },
  {
    id: 'review-4',
    patientName: 'Vikramaditya Rao',
    rating: 5,
    treatment: 'Clear Aligners',
    dateLabel: 'September 2026',
    quote:
      'No putty impressions, clear upfront cost with monthly EMI, and Dr. Priya tracked my scan progress every two months. My lower crowding closed right on schedule.',
  },
  {
    id: 'review-5',
    patientName: 'Neha Chawla',
    rating: 5,
    treatment: 'Preventive & Cleaning',
    dateLabel: 'August 2026',
    quote:
      'Spotless clinic, warm-water Airflow cleaning that didn’t trigger sensitivity at all, and zero hard-sell. Our whole family is now on their ₹999 annual care plan.',
  },
];

export const PREVENTIVE_CARE_PLAN: PreventiveCarePlan = {
  name: 'Alba Smile Care Plan — Individual',
  price: '₹999',
  billingCycle: 'per year',
  tagline: '20% off restorative care',
  inclusions: [
    '2 checkups & consultations yearly',
    '2 ultrasonic & Airflow cleanings',
    'Digital X-rays included when needed',
    '20% off fillings, crowns & whitening',
  ],
  familyAddOn: {
    label: 'Family Add-On Option',
    price: '+₹749 / member / year',
    detail: 'Extend identical preventive benefits and 20% restorative savings to spouses, parents, or children.',
  },
};

export const familyCarePlan: PreventiveCarePlan = {
  name: 'Alba Smile Care Plan — Family',
  price: '₹2,499',
  billingCycle: 'per year (up to 4 members)',
  tagline: '20% off restorative care for all 4 members',
  inclusions: [
    '8 checkups & consultations yearly',
    '8 ultrasonic & Airflow cleanings',
    'Shared digital X-rays when needed',
    'Priority back-to-back family slots',
  ],
  familyAddOn: {
    label: 'Covers up to 4 family members',
    price: '₹2,499 / year flat',
    detail: 'All four enrolled family members share preventive care and 20% restorative savings.',
  },
};

export const CLINIC_FAQS: ClinicFaq[] = [
  {
    id: 'faq-pain',
    topic: 'Comfort & Pain',
    question: 'Are root canals and dental implants really painless at Alba Dental?',
    answer:
      'Yes. We apply high-strength topical numbing gel first, then use microprocessor-controlled buffered anaesthesia that delivers numbing solution slowly below pressure thresholds. Most patients report only light vibration during treatment.',
  },
  {
    id: 'faq-pricing',
    topic: 'Pricing & EMI',
    question: 'How transparent is pricing, and do you offer EMI options?',
    answer:
      'After your 3D scan and consultation, you receive an itemised written treatment plan before any procedure begins — with no surprise lab or sterilisation fees. Treatments above ₹10,000 qualify for 0% interest 3-to-12 month EMI plans.',
  },
  {
    id: 'faq-implants',
    topic: 'Implant Longevity',
    question: 'How long do titanium dental implants last?',
    answer:
      'With routine twice-yearly hygiene visits and normal home brushing, medical-grade titanium implants fuse permanently with jawbone and commonly last 20+ years to a lifetime. The custom ceramic crown typically lasts 15+ years.',
  },
  {
    id: 'faq-duration',
    topic: 'Appointment Time',
    question: 'How long does a typical first visit or cleaning take?',
    answer:
      'A first consultation with 3D intraoral scanning takes about 30 minutes, while a preventive cleaning takes 40 minutes. We schedule single-patient buffers so you rarely wait more than 5 minutes.',
  },
  {
    id: 'faq-sterilisation',
    topic: 'Sterilisation',
    question: 'What sterilisation standards does the clinic follow?',
    answer:
      'We follow a 7-step European Class-B vacuum autoclave protocol. Every handpiece and instrument is ultrasonically cleaned, sealed in an indicator pouch, sterilised at 134°C, and unsealed chairside in front of you.',
  },
  {
    id: 'faq-emergencies',
    topic: 'Emergencies',
    question: 'Can I be seen on the same day for severe toothache or a broken tooth?',
    answer:
      'Yes. We hold dedicated daily emergency slots and operate a direct urgent line (+91 98100 42199) Monday through Sunday for sudden pain, swelling, knocked-out teeth, or loose crowns.',
  },
];
