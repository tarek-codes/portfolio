// Single source of truth for portfolio content. Sources: CV (2026), GitHub, old portfolio.
export const profile = {
  name: 'Tarek Alam Bhuiyan',
  role: 'Software Engineer · AI-Native Full-Stack Developer · Generalist',
  summary:
    'Based in Dhaka, Bangladesh, I build full-stack web applications, backend services and AI systems: REST APIs, authentication, real-time features, RAG pipelines and ML models. BSc in Computer Science & Engineering from BRAC University, with a solid footing in data structures, algorithms and system design.',
  email: 'tarekalambhuiyan@gmail.com',
  links: [
    {label: 'GitHub', href: 'https://github.com/tarek-codes'},
    {label: 'LinkedIn', href: 'https://www.linkedin.com/in/tarekalambhuiyan'},
    {label: 'LeetCode', href: 'https://leetcode.com/u/2ManyFaces/'},
    {label: 'X', href: 'https://x.com/Tarek11X'},
  ],
};

export const about = {
  photo: '/img_trk.jpeg',
  // more photos tucked behind the portrait; double-click the portrait to fan them out
  morePhotos: ['/about/blue-gown.webp', '/about/baby.webp', '/about/riverside-bw.webp'] as string[],
  paragraphs: [
    'Hello, I’m Tarek. I’m a software engineer from Dhaka who’s happiest when a messy idea turns into something that actually works, and who would rather ship it than just talk about it.',
    'Away from the keyboard you’ll find me exploring Bangladesh, lost in a playlist, or halfway through another series. And somewhere in the group chat, I’m usually the one making everyone laugh.',
  ],
  // Personal interests, shown as highlighted pills.
  hobbies: [
    {label: 'Travelling', to: '/interests/travelling', icon: 'travel'},
    {label: 'Photography', to: '/interests/photography', icon: 'photography'},
    {label: 'Writing', to: '/interests/writing', icon: 'writing'},
    {label: 'Listening to Music', to: '/interests/music', icon: 'music'},
    {label: 'Memes', to: '/interests/memes', icon: 'memes'},
    {label: 'Playing Video Games', to: '/interests/gaming', icon: 'gaming'},
    {label: 'Learning New Technologies', to: '/interests/learning', icon: 'learning'},
    {label: 'TV Series & Movies', to: '/interests/watching', icon: 'watching'},
  ] as {label: string; to?: string; icon?: string}[],
  interests: [
    'Full-Stack Development',
    'Backend & APIs',
    'Agentic Engineering',
    'Machine Learning',
    'NLP',
    'Data Engineering',
    'System Design',
    'Hackathons',
  ],
};

type Org = {logo?: string; logoBg?: string; initials?: string};
export type ExperienceKind = 'work' | 'research';

export const experience: (Org & {kind: ExperienceKind; role: string; org: string; brand?: string; when: string; where: string; points: string[]})[] = [
  {
    role: 'Software Engineer Intern, Development Team',
    kind: 'work',
    org: 'Lofistack', brand: '#9b5de5',
    logo: '/logos/lofistack.png', logoBg: '#42296b',
    when: 'Nov 2026 – Present',
    where: 'Remote · Chattogram',
    points: [
      'Recruited through the Lofistack Hackathon 2026 after placing 1st Runner-Up.',
      'Developing custom full-stack web, mobile and AI solutions for real-world products and client requirements.',
      'Contributing across the SDLC, from requirement analysis and research to implementation and deployment.',
    ],
  },
  {
    role: 'Jr. Software Engineer, R&D Team',
    kind: 'work',
    org: 'Penta Global Limited', brand: '#3b82f6',
    logo: '/logos/penta-mark.png', logoBg: '#0e1e3d',
    when: 'Sep 2026 – Present',
    where: 'Dhaka',
    points: [
      'Research and technical analysis for AVN (All Victims & Veterans Network), a platform documenting state violence in Bangladesh.',
      'Data cleaning, preprocessing and transformation to structure and process AVN case records.',
    ],
  },
  {
    role: 'Researcher',
    kind: 'research',
    org: 'ELITE Research Lab LLC', brand: '#6366f1',
    logo: '/logos/elite.png', logoBg: '#f5f5f5',
    when: 'Aug 2026 – Present',
    where: 'Remote · New York, USA',
    points: ['Research in Deep Learning, Medical Imaging and NLP.'],
  },
  {
    role: 'Jr. AI Engineer, Operations Team',
    kind: 'work',
    org: 'Betopia Limited', brand: '#f97316',
    logo: '/logos/betopia-mark.png', logoBg: '#0b0b0b',
    when: 'Feb 2026 – Aug 2026',
    where: 'Dhaka',
    points: [
      'Selected among the top 40 of the Betopia Tech Recruitment Program (BTRP, Batch 01); promoted from Trainee Software Engineer to Junior AI Engineer, ranking 2nd of 40.',
      'Built 3+ production-ready RAG systems with LangChain, embedding models and vector databases: ingestion, chunking, retrieval and response generation.',
      'Built 5+ end-to-end ML pipelines covering preprocessing, EDA, training, evaluation and deployment.',
    ],
  },
];

export const education: (Org & {degree: string; school: string; when: string; where: string; note: string; location?: string; lat?: number; lon?: number; bio?: string; image?: string; imageAlt?: string})[] = [
  {
    degree: 'BSc in Computer Science & Engineering',
    school: 'BRAC University',
    logo: '/logos/bracu.svg', logoBg: '#f5f5f5',
    when: 'Jan 2022 – Jan 2026',
    where: 'Dhaka',
    note: 'Thesis: XEB-FuseNet, a multimodal deep-learning framework for thoracic disease diagnosis.',
    location: 'Kha 224, Bir Uttam Rafiqul Islam Avenue, Merul Badda, Dhaka', lat: 23.7735, lon: 90.4242,
    bio: 'A private research university in Dhaka, founded in 2001 as a branch of Sir Fazle Hasan Abed\u2019s BRAC. This is where I earned my BSc in Computer Science & Engineering and wrote my thesis.',
    image: '/institutions/bracu.webp', imageAlt: 'An aerial view of the BRAC University campus in Merul Badda, with its solar roof, green rooftop field and green facade',
  },
  {
    degree: 'Higher Secondary Certificate (HSC), Science',
    school: 'Govt. Mohammadpur Model School and College',
    logo: '/logos/mmsc.png', logoBg: '#f5f5f5',
    when: 'Jan 2019 – Dec 2020',
    where: 'Dhaka',
    note: '',
    location: 'Mohammadpur, Dhaka', lat: 23.767, lon: 90.368,
    bio: 'A public co-educational school and college in Dhaka with more than 3,500 students. I completed my Higher Secondary Certificate here, in the Science group.',
    image: '/institutions/mmsc.webp', imageAlt: 'The main academic building of Government Mohammadpur Model School and College behind its playground',
  },
  {
    degree: 'Secondary School Certificate (SSC), Science',
    school: 'Dhanmondi Govt. Boys\u2019 High School',
    logo: '/logos/dgbhs.png', logoBg: '#f5f5f5',
    when: 'Jan 2017 – Dec 2018',
    where: 'Dhaka',
    note: '',
    location: 'Mirpur Road, Lalmatia, Dhaka 1215', lat: 23.75755, lon: 90.37542,
    bio: 'A public boys\u2019 school on Mirpur Road. It sheltered the Mukti Bahini during the Liberation War, and it is where I finished my Secondary School Certificate, in the Science group.',
    image: '/institutions/dgbhs.webp', imageAlt: 'The school building and playground of Dhanmondi Government Boys\u2019 High School',
  },
];

export type Shot = {page: string; src: string; href: string};
export type Doc = {label: string; href: string};

export type Project = {
  slug: string;
  name: string;
  kind: string;
  tagline?: string;
  summary: string;
  overview: string;
  problem?: string;
  highlights: string[];
  stack: string[];
  hero?: string;
  heroFit?: 'cover' | 'contain';
  shots?: Shot[];
  docs?: Doc[];
  code?: string;
  live?: string;
};

export const projects: Project[] = [
  {
    slug: 'avn',
    name: 'AVN',
    kind: 'Research · Data · Live Platform',
    tagline: 'Public Record of State Violence',
    summary: 'A victim-led public record of state violence in Bangladesh, documenting cases since 2009.',
    overview:
      'The All Victims & Veterans Network (AVN) is a public, open-access record of state violence in Bangladesh: extra-judicial killings, border killings, custodial deaths, death-penalty records and the Shapla massacre. I work on it as part of the R&D team at Penta Global Limited.',
    problem:
      'Records of state violence in Bangladesh are scattered, hard to verify and rarely presented from the victims’ side. AVN needed one structured, open-access record that anyone can search, with messy case data cleaned and transformed so it can be trusted.',
    highlights: [
      'Research and technical analysis for the platform.',
      'Data cleaning, preprocessing and transformation to structure and process AVN case records.',
      'Live at avnbd.org with dedicated pages per category of violence.',
    ],
    stack: ['Research', 'Data Cleaning', 'Data Transformation'],
    hero: '/shots/avn-home.jpg',
    live: 'https://avnbd.org/',
    shots: [
      {page: 'Home', src: '/shots/avn-home.jpg', href: 'https://avnbd.org/'},
      {page: 'Extra-Judicial Killing', src: '/shots/avn-ejk.jpg', href: 'https://avnbd.org/extra-judicial-killing'},
      {page: 'Border Killing', src: '/shots/avn-border.jpg', href: 'https://avnbd.org/border-killing'},
      {page: 'Custodial Death', src: '/shots/avn-custody.jpg', href: 'https://avnbd.org/custodial-death'},
      {page: 'Shapla Massacre', src: '/shots/avn-shapla.jpg', href: 'https://avnbd.org/shapla-massacre'},
    ],
  },
  {
    slug: 'xeb-fusenet',
    name: 'XEB-FuseNet',
    kind: 'Thesis · Deep Learning',
    tagline: 'Thoracic Disease Multimodal AI',
    summary:
      'Hierarchical attention-based fusion of chest X-rays, ECG and blood labs for thoracic disease diagnosis. 0.916 AUC for Edema.',
    overview:
      'My BSc thesis at BRAC University: a two-stage hierarchical attention-based multimodal deep learning framework that integrates chest X-rays (CXR, 299×299 via InceptionV3), 12-lead ECG signals (12×5000 via 1D-ResNet), and 50 blood laboratory biomarkers (MLP with GELU) across five thoracic disease classes—Atelectasis, Cardiomegaly, Edema, Lung Opacity, and Pleural Effusion—on 11,622 Symile-MIMIC hospital admissions.',
    problem:
      'Diagnosing thoracic disease from a single modality misses complementary cardiopulmonary and biochemical signals that clinicians read together. Existing multimodal approaches often stop at dual modalities or fixed fusion; XEB-FuseNet uses two-stage softmax attention and modality dropout (p = 0.2) to adaptively weight each modality per disease.',
    highlights: [
      'Modality-specific encoders: InceptionV3 (2048-d) for CXR, 1D-ResNet (512-d) for 12-lead ECG, and MLP 256→128→64 with GELU for 50 blood lab features.',
      'Two-stage hierarchical softmax attention: Stage 1 fuses CXR + ECG (256-d); Stage 2 fuses Stage 1 + blood labs (128-d).',
      'Edema AUC of 0.916 (F1 0.780), outperforming unimodal CXR (0.872 AUC) and dual fusion (0.893 AUC), while cutting Edema false negatives from 301 to 79.',
      'Pleural Effusion AUC of 0.880 (F1 0.843), Lung Opacity AUC of 0.781 (F1 0.802), and Cardiomegaly F1 of 0.787.',
      'Grad-CAM visual interpretability on lung/pleural regions and DeLong’s statistical test (p < 0.001) confirming significant multimodal gain.',
    ],
    stack: ['PyTorch', 'InceptionV3', 'ResNet1D', 'MLP', 'Grad-CAM', 'AdamW'],
    hero: '/shots/xeb-fusenet-hero.jpg',
    docs: [
      {label: 'XEB-FuseNet Research Paper (PDF)', href: '/docs/xeb-fusenet/XEB-FuseNet.pdf'},
    ],
  },
  {
    slug: 'fishlens',
    name: 'FishLens',
    kind: 'Capstone · Deep Learning · Full-Stack',
    tagline: 'Freshwater Fish Species Classifier',
    summary:
      'Identifies 28 freshwater fish species from a single photo with 99.89% accuracy, Grad-CAM explanations and an 83 MB INT8 model that runs in ~75 ms on a CPU.',
    overview:
      'My final capstone for the SICIP Machine Learning & Deep Learning Certification at BRAC University. Fish markets in Bangladesh still sort fish by eye, which is slow and error-prone for look-alikes such as Rui, Katla and Mrigal. FishLens takes one fish photo and returns the top species with English, Bangla and scientific names, confidence scores, a "Not sure" warning below a validation-calibrated threshold, and Grad-CAM heatmaps that show what drove the decision.',
    problem:
      'Fish markets in Bangladesh still sort fish by eye, which is slow and error-prone for look-alikes such as Rui, Katla and Mrigal. The goal was a model that names the species from a single photo, says when it is unsure, and runs fast on a plain CPU.',
    highlights: [
      'Test Macro-F1 of 0.9984 and 99.89% top-1 accuracy on a held-out set of 4,740 images, evaluated once after the model was frozen.',
      'Leakage-free splits: perceptual-hash deduplication found 3,234 near-duplicate groups before the 70/15/15 split.',
      '30 MLflow runs across 6 pretrained backbones and 3 study stages; the winner is ViT-B/16 with a custom FishLensHead.',
      'Deployed as an 83.25 MB INT8 ONNX model, about 76% smaller, at ~75 ms per image on a CPU with no accuracy loss.',
      'Honest about limits: accuracy falls to 56.89% on out-of-distribution photos from other regions, which is the main next step.',
      'A FastAPI + Next.js workbench with batch prediction, 8-model comparison and a species atlas, plus a lightweight Streamlit app, both in Docker.',
    ],
    stack: ['PyTorch', 'ViT-B/16', 'ONNX', 'MLflow', 'FastAPI', 'Next.js', 'Docker'],
    hero: '/shots/fishlens-prediction.jpg',
    code: 'https://github.com/tarek-codes/Fish_Species_Recognition_System',
  },
  {
    slug: 'assignflow',
    name: 'AssignFlow',
    kind: 'Full-Stack · Live',
    tagline: 'Assignment Management System',
    summary: 'Role-based assignment and submission management platform with 15+ REST endpoints and Redis caching.',
    overview:
      'A modern assignment management platform with dedicated portals for admins, teachers and students: classes, assignments, multi-file submissions, grading, analytics and bilingual UI.',
    problem:
      'Teachers, students and admins often manage assignments through scattered tools and chat threads. AssignFlow gives each role its own portal for classes, submissions, grading and analytics in one place.',
    highlights: [
      '3 user roles, 7+ core modules, authentication, protected routes, submissions and dashboards.',
      '15+ REST endpoints with ASP.NET Core for authentication, assignments, submissions, grading, classes and analytics.',
      'Redis caching and optimized queries for frequently accessed data.',
    ],
    stack: ['Next.js', 'ASP.NET Core', 'PostgreSQL', 'Redis', 'TypeScript'],
    hero: '/shots/assignflow-home.jpg',
    live: 'https://assignflow-bd.vercel.app/',
    code: 'https://github.com/tarek-codes/assignflow',
    shots: [
      {page: 'Landing', src: '/shots/assignflow-home.jpg', href: 'https://assignflow-bd.vercel.app/'},
      {page: 'Login', src: '/shots/assignflow-login.jpg', href: 'https://assignflow-bd.vercel.app/login'},
      {page: 'Register', src: '/shots/assignflow-register.jpg', href: 'https://assignflow-bd.vercel.app/register'},
    ],
  },
  {
    slug: 'school-result-engine',
    name: 'School Result & GPA Engine',
    kind: 'Hackathon · Full-Stack · Live',
    tagline: 'School Result & GPA Processing',
    summary: 'Deterministic result processing and GPA calculation for secondary schools, with a formal sign-off before publishing.',
    overview:
      'Built in the 4-hour Lofistack Hackathon 2026 as part of Team VibeStack, the 1st Runner-Up. A tabulation suite for head examiners, teachers and school administrators that processes marks into grade points, GPA and printable transcripts.',
    problem:
      'Processing school results by hand invites rounding drift, missed failing subjects and unreviewed publication. The task was a deterministic engine that validates marks, calculates GPA exactly and requires a formal sign-off before results go out.',
    highlights: [
      'Dual-component verification: theory and practical marks must each pass on their own before subject aggregation.',
      'Elective bonus and compulsory-failure locking, following standard curriculum guidelines.',
      'Fixed-divisor decimal engine that removes floating-point drift from every aggregate.',
      'CSV and JSON ingestion with row-level error diagnostics, plus cohort failure analytics.',
      'Formal pre-publication sign-off and official single-page transcripts.',
    ],
    stack: [],
    hero: '/shots/result-gpa-home.jpg',
    live: 'https://lsh26-t069-p08.vercel.app/',
    shots: [
      {page: 'Overview', src: '/shots/result-gpa-home.jpg', href: 'https://lsh26-t069-p08.vercel.app/'},
      {page: 'Features', src: '/shots/result-gpa-features.jpg', href: 'https://lsh26-t069-p08.vercel.app/'},
    ],
  },
  {
    slug: 'khoroch',
    name: 'Khoroch',
    kind: 'AI · Full-Stack · Live',
    tagline: 'AI-Powered Finance Tracker',
    summary: 'Bilingual (English and বাংলা) AI expense tracker: speak or snap a receipt and Gemini logs it for you.',
    overview:
      'A personal finance manager built for Bangladesh and global workflows. Say "Uber ride 250 taka and dinner 450 taka" in English or Bangla, or upload a receipt photo, and Gemini turns it into structured entries. It also covers budgets, utility bills, subscriptions, a lend and borrow ledger and spending analytics. The frontend runs on Vercel and the API with PostgreSQL on Render.',
    problem:
      'Tracking everyday spending is tedious, and most apps are English-only and ignore how people in Bangladesh pay, such as bKash and Nagad. Khoroch makes logging effortless: speak or snap a receipt, in Bangla or English, and the AI files it.',
    highlights: [
      'Voice-to-expense in Bangla and English: extracts merchants, amounts, categories and payment channels such as bKash.',
      'Receipt OCR with Gemini Vision: multi-item totals, taxes and discounts, with receipts stored on Cloudinary.',
      'Dashboard with budget progress, category donut chart, 6-month spending trend and payment-method breakdown.',
      'Utility bills tracker (DESCO, NESCO, DPDC, Titas, WASA), recurring subscription renewals and a lend and borrow ledger with one-click settlement.',
      'Instant English / বাংলা switch with Bengali numerals and Taka (৳), plus light and dark themes.',
      'Hardened backend: JWT with refresh secrets, login rate limiting, Helmet headers and configurable CORS.',
    ],
    stack: ['Next.js 16', 'React 19', 'NestJS', 'TypeORM', 'PostgreSQL', 'Gemini', 'Zustand', 'Tailwind CSS', 'Cloudinary'],
    hero: '/shots/khoroch-home.jpg',
    live: 'https://khorochbd.vercel.app',
    shots: [
      {page: 'Landing', src: '/shots/khoroch-home.jpg', href: 'https://khorochbd.vercel.app/'},
      {page: 'Features', src: '/shots/khoroch-features.jpg', href: 'https://khorochbd.vercel.app/#features'},
      {page: 'Voice entry', src: '/shots/khoroch-voice.jpg', href: 'https://khorochbd.vercel.app/'},
      {page: 'Receipt scan', src: '/shots/khoroch-receipt.jpg', href: 'https://khorochbd.vercel.app/'},
      {page: 'How it works', src: '/shots/khoroch-steps.jpg', href: 'https://khorochbd.vercel.app/'},
      {page: 'Dashboard', src: '/shots/khoroch-dashboard.jpg', href: 'https://khorochbd.vercel.app/'},
      {page: 'Expenses', src: '/shots/khoroch-expenses.jpg', href: 'https://khorochbd.vercel.app/'},
      {page: 'Bills', src: '/shots/khoroch-bills.jpg', href: 'https://khorochbd.vercel.app/'},
      {page: 'Subscriptions', src: '/shots/khoroch-subscriptions.jpg', href: 'https://khorochbd.vercel.app/'},
      {page: 'Lend & Borrow', src: '/shots/khoroch-lend-borrow.jpg', href: 'https://khorochbd.vercel.app/'},
      {page: 'Analytics', src: '/shots/khoroch-analytics.jpg', href: 'https://khorochbd.vercel.app/'},
    ],
    code: 'https://github.com/tarek-codes/Khoroch-AI-Powered-Expense-Tracker',
  },
  {
    slug: 'vibespot',
    name: 'VibeSpot',
    kind: 'Full-Stack · Team of 5',
    tagline: 'Venue & Event Discovery Platform',
    summary: 'Community-powered venue and event discovery for Dhaka, with Google sign-in that cut login time ~60%.',
    overview:
      'A discovery platform for venues and events in Dhaka. Users check in, save wishlists and leave ratings and reviews; admins moderate through role-based dashboards. Built by an Agile team of five.',
    problem:
      'Finding good venues and events in Dhaka relies on word of mouth and scattered social posts. VibeSpot gives the community one place to discover, check in, save and review, with quick Google sign-in.',
    highlights: [
      '8+ core features: discovery, check-ins, wishlists, ratings and reviews.',
      '12+ REST APIs with Laravel Sanctum token authentication and role-based admin dashboards.',
      'Google OAuth via Laravel Socialite, reducing login and sign-up time by ~60% over manual entry.',
    ],
    stack: ['Next.js', 'Laravel', 'PostgreSQL', 'Tailwind'],
    hero: '/shots/vibespot-cover.webp',
    code: 'https://github.com/betopia-btrp/VibeSpot-Hangout-Platform',
  },
  {
    slug: 'petsphere',
    name: 'PetSphere',
    kind: 'Full-Stack',
    tagline: 'Pet Adoption & Management System',
    summary: 'Pet adoption and management system with JWT auth, RBAC and real-time chat.',
    overview:
      'A comprehensive pet adoption and management system: listings, adoption requests, lost reports and health tracking, with one-to-one messaging between users.',
    problem:
      'Pet adoption, lost-pet reports and health records are usually handled in separate places, with no direct line between owners and adopters. PetSphere brings them together with built-in one-to-one chat.',
    highlights: [
      '10+ core features including pet listings, adoption requests, lost reports and health tracking.',
      '15+ RESTful endpoints with JWT authentication and role-based authorization.',
      'One-to-one messaging over WebSockets (Socket.IO).',
    ],
    stack: ['Node.js', 'Express', 'MongoDB', 'Socket.IO', 'Tailwind'],
    hero: '/shots/petsphere-cover.webp',
    code: 'https://github.com/2ManyFaces/PetSphere_CSE471_Section06_Group07',
  },
  {
    slug: 'word2sense',
    name: 'Word2Sense',
    kind: 'NLP · Research',
    tagline: 'Word Representation NLP Benchmark',
    summary: 'Compares word representations on ~340k QA pairs. Best: BiLSTM + Skip-gram at 0.725 accuracy.',
    overview:
      'A comparative study of text representations for multi-class text classification, pairing BoW, TF-IDF, GloVe and Skip-gram with classical ML and neural models.',
    problem:
      'Choosing how to turn text into numbers (BoW, TF-IDF, GloVe or Skip-gram) strongly affects a classifier, yet the trade-offs are rarely compared on one dataset. This study measures them side by side on about 340k question-answer pairs.',
    highlights: [
      '~340k question-answer pairs across 10 categories.',
      'Best result: BiLSTM with Skip-gram embeddings at 0.725 accuracy.',
    ],
    stack: ['Python', 'BiLSTM', 'scikit-learn', 'GloVe'],
    hero: '/shots/word2sense-cover.webp',
    code: 'https://github.com/tarek-codes/Word2Sense_Multi-Class-Text-Classification',
  },
  {
    slug: 'mycopredict',
    name: 'MycoPredict',
    kind: 'Machine Learning · Live Demo',
    tagline: 'Mushroom Edibility Classifier',
    summary: 'Mushroom edibility classification on 8,124 samples, with an interactive web demo that predicts from 21 traits.',
    overview:
      'Classifies mushrooms as edible or poisonous on the UCI Mushroom dataset, from exploratory analysis and feature encoding through model comparison. The live demo lets you pick any of 21 traits, leave the rest unknown, and get a prediction with a confidence score.',
    problem:
      'Telling edible mushrooms from poisonous ones by eye is risky. This project asks how reliably standard machine-learning models can make that call from a mushroom’s recorded features.',
    highlights: [
      '8,124 samples with 22 features.',
      '6+ models compared on accuracy, F1, recall and AUC.',
      '92%+ average accuracy.',
      'Live demo with a model switcher (decision tree, random forest, naive Bayes, k-nearest neighbors) and each model’s accuracy, confusion matrix and most informative traits.',
      'Predicts from partial input: unknown traits are allowed, and the result comes with a confidence score.',
      'Honest about limits: near-perfect scores reflect how separable this dataset is, not real-world reliability, and the demo warns never to eat a wild mushroom based on it.',
    ],
    stack: ['scikit-learn', 'Pandas', 'Seaborn', 'NumPy'],
    hero: '/shots/mycopredict-home.jpg',
    live: 'https://mycopredict.vercel.app/',
    shots: [
      {page: 'Demo', src: '/shots/mycopredict-home.jpg', href: 'https://mycopredict.vercel.app/'},
      {page: 'Poisonous prediction', src: '/shots/mycopredict-poisonous.jpg', href: 'https://mycopredict.vercel.app/'},
      {page: 'Edible prediction (light)', src: '/shots/mycopredict-edible.jpg', href: 'https://mycopredict.vercel.app/'},
    ],
    code: 'https://github.com/tarek-codes/MycoPredict-Mushroom-Edibility-Prediction-Using-ML',
  },
  {
    slug: 'smart-irrigation',
    name: 'Solar-Powered Smart Irrigation',
    kind: 'IoT · Embedded Systems · Robotics',
    tagline: 'Autonomous Solar Irrigation System',
    summary: 'An autonomous, off-grid irrigation and remote monitoring system with dual water sources and solar tracking.',
    overview:
      'A CSE461 Introduction to Robotics project (Oct\u2013Dec 2025, BRAC University): an autonomous, solar-powered smart irrigation system built on Arduino UNO R3 with 8 sensors (soil moisture, dual water-level probes, DHT22, rain sensor, and dual LDRs), 5 actuators, and battery backup. It automatically prioritizes rainwater over fish-tank water, tracks the sun with a 180° servo, and supports wireless remote monitoring and control via Bluetooth (HC-05) and GSM/SMS (SIM800L) alongside an I2C LCD.',
    problem:
      'Agriculture accounts for roughly 70% of freshwater use, and traditional manual irrigation wastes 30\u201350% through over-watering, lack of monitoring, and unreliable grid power. The goal was a low-cost, off-grid autonomous system that waters only when soil is dry, optimizes water sources, and stays controllable remotely.',
    highlights: [
      'Arduino UNO R3 state-machine controller (IDLE → EVALUATE → WATER → LOCKOUT) triggering dual relay pumps (100 ml/5s) when soil moisture drops below threshold (<300) and rain is not detected.',
      'Dual water source prioritization: selects rainwater first and falls back to fish-tank water when rainwater is low (<300).',
      '180° LDR-based solar tracking (2°/5s) for optimal solar charging and battery backup.',
      'Dual wireless communication via UART (HC-05 Bluetooth & SIM800L GSM/SMS) and live status readout on an I2C 16×2 LCD, aligning with UN SDG 6 & 12.',
    ],
    stack: ['Arduino UNO R3', 'Embedded Systems', 'IoT', 'C++', 'HC-05 Bluetooth', 'SIM800L GSM', 'I2C / UART'],
    hero: '/shots/smart-irrigation-hero.jpg',
    docs: [
      {label: 'Project Poster — CSE461 Introduction to Robotics (PDF)', href: '/docs/smart-irrigation/poster.pdf'},
    ],
  },
  {
    slug: 'enterprise-network',
    name: 'Enterprise Network Design',
    kind: 'Networking · Cisco Packet Tracer',
    tagline: 'Multi-Zone Enterprise Network',
    summary: 'A multi-zone enterprise network connecting five organizations and an apartment committee.',
    overview:
      'A university project (Nov\u2013Dec 2025, BRAC University): a multi-zone enterprise network designed and simulated in Cisco Packet Tracer, connecting five organizational networks and an apartment committee network.',
    problem:
      'Connecting several organizations and a residential committee needs careful addressing and services so every zone can reach the others. The task was to design and simulate that multi-zone network with efficient subnetting.',
    highlights: [
      'Network topology with VLSM subnetting and IP addressing.',
      'OSPF dynamic routing, static/default routes, and WAN connectivity.',
      'Router interface configuration, DHCP, DNS, web and email services.',
      'Inter-network communication across all zones.',
    ],
    stack: ['Cisco Packet Tracer', 'Computer Networking', 'VLSM', 'OSPF', 'DHCP', 'DNS'],
    hero: '/shots/enterprise-network-topology.png',
    heroFit: 'contain',
    code: 'https://github.com/tarek-codes/CSE421_Computer-Networks_Project',
    docs: [
      {label: 'VLSM Tree, Address Table, Configuration Commands & Assumptions (PDF)', href: '/docs/enterprise-network/vlsm-address-table-config.pdf'},
      {label: 'End of the Experiment Report (PDF)', href: '/docs/enterprise-network/end-of-experiment.pdf'},
      {label: 'Work Distribution (PDF)', href: '/docs/enterprise-network/work-distribution.pdf'},
      {label: 'Cisco Packet Tracer Simulation (.pkt)', href: '/docs/enterprise-network/CSE421_Project_Final.pkt'},
    ],
  },
];

export const skills: {group: string; items: string[]}[] = [
  {group: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'PHP', 'C', 'C++', 'SQL']},
  {group: 'Web & Backend', items: ['Next.js', 'React', 'Node.js', 'NestJS', 'Django', 'FastAPI', 'Laravel', 'Tailwind CSS', 'Playwright', 'Locust']},
  {group: 'AI / ML', items: ['PyTorch', 'TensorFlow', 'Keras', 'scikit-learn', 'LangChain', 'LlamaIndex', 'ChromaDB', 'Pandas']},
  {group: 'Data & Tools', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker', 'Git', 'Celery', 'Postman', 'Figma']},
  {group: 'Spoken Languages', items: ['Bangla', 'English', 'Japanese']},
];

export const achievements = [
  {
    title: 'Lofistack Hackathon 2026',
    group: 'Hackathons',
    note: '1st Runner-Up · Team VibeStack (team lead) · 180+ entries, 72 finalists',
    href: 'https://my-certificates.com/certificates/6aa02325df30fc41b2cd7735',
    image: '/lofi.jpg',
    imageAlt: 'Lofistack Hackathon 2026 1st Runner-Up poster: Team VibeStack, Faisal Hossain and Tarek Alam Bhuiyan',
    imageHref: 'https://live.hackathon.lofistack.com/prizegiving',
  },
  {title: 'BUCC Intrahacktive Hackathon', group: 'Hackathons', note: 'Database Wizard · BRAC University Computer Club', href: 'https://drive.google.com/file/d/1QnVPVa141Mral5nBFhLEMUsCOVzNdj5o/view', image: '/certs/bucc-database-wizard.webp', imageAlt: 'Certificate: Database Wizard award, BUCC Intrahacktive Hackathon'},
  {title: 'MIST Neofetch Hackathon', group: 'Hackathons', note: 'Programming Hero · MIST Innovation Club', href: 'https://drive.google.com/file/d/15Gw8_R1a3b7WHYZpvAcI4iicteZhYD3o/view', image: '/certs/mist-neofetch.webp', imageAlt: 'Certificate: MIST Neofetch Hackathon, Programming Hero'},
  {title: 'SICIP Training on MLDL', group: 'Training', note: 'Certificate Course on Machine Learning and Deep Learning · Ministry of Finance & Asian Development Bank', href: 'https://drive.google.com/file/d/1m_ayJ4wHRfG4NN6X31K879U5fqZzXmcj/view', image: '/certs/sicip-mldl.webp', imageAlt: 'SICIP Certificate Course on Machine Learning and Deep Learning, with BRAC University, Government of Bangladesh and ADB logos'},
  {title: 'DofE: Duke of Edinburgh’s International Award', group: 'Certifications', note: 'Bronze · 2022 · The Duke of Edinburgh’s Award Foundation', href: 'https://drive.google.com/file/d/1Htl9szl1CPnxYtIJ9OrH4lpe7bM5tw-Q/view', image: '/certs/dofe-bronze.webp', imageAlt: 'The Duke of Edinburgh’s Award DofE emblem on a bronze plaque'},
  {title: 'AI Fundamentals', group: 'Certifications', note: 'DataCamp', href: 'https://www.datacamp.com/skill-verification/AIF0025451703728', image: '/certs/datacamp-ai-fundamentals.webp', imageAlt: 'DataCamp certificate: AI Fundamentals'},
  {title: 'Intermediate SQL', group: 'Certifications', note: 'DataCamp', href: 'https://www.datacamp.com/completed/statement-of-accomplishment/course/114e366d7194002d5c73c64232aacbdb96b95786', image: '/certs/datacamp-intermediate-sql.webp', imageAlt: 'DataCamp certificate: Intermediate SQL'},
];


/* ---------- Interests pages ---------- */

export type Spot = {
  name: string; lat: number; lon: number; district: string;
  /** Shown in a popup when the spot is picked: an interesting fact and a hero image (with its credit). */
  fact?: string; image?: string; imageAlt?: string; imageCredit?: string; imageCreditHref?: string;
};
export type Place = {id: string; name: string; area: string; lat: number; lon: number; district: string; spots: Spot[]};


/**
 * Places visited in Bangladesh. Each place has a main point (lat/lon) and the specific spots visited there.
 * Add a place or a spot with its coordinates and it shows up on the map and in the list.
 */
export const travel: Place[] = [
  {
    id: 'sylhet', name: 'Sylhet', area: 'Sylhet Division', lat: 24.8949, lon: 91.8687, district: 'Sylhet',
    spots: [
      {name: 'Jaflong', lat: 25.1730, lon: 92.0203, district: 'Sylhet',
        fact: 'Jaflong is a hill station right on the border with Meghalaya, in India, shadowed by subtropical mountains and rainforest. It is known for its stone collections and is home to the Khasi people.',
        image: '/spots/jaflong.webp', imageAlt: 'A worker carrying baskets through misty tea fields near Jaflong, Sylhet',
        imageCredit: 'Photo: Abdul Momin, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Jaflong_Sylhet.jpg'},
      {name: 'Ratargul Swamp Forest', lat: 25.0121, lon: 91.9229, district: 'Sylhet',
        fact: 'Ratargul was once thought to be the only swamp forest in Bangladesh, and it is still one of the few freshwater swamp forests in the world. When the rains come its trees stand in water, and you explore it by boat.',
        image: '/spots/ratargul.webp', imageAlt: 'Trees standing in floodwater in Ratargul Swamp Forest',
        imageCredit: 'Photo: Tawkir.ahmad, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:%E0%A6%AA%E0%A6%BE%E0%A6%A8%E0%A6%BF%E0%A6%A4%E0%A7%87_%E0%A6%A8%E0%A6%BF%E0%A6%AE%E0%A6%9C%E0%A7%8D%E0%A6%9C%E0%A6%BF%E0%A6%A4_%E0%A6%B0%E0%A6%BE%E0%A6%A4%E0%A6%BE%E0%A6%B0%E0%A6%97%E0%A7%81%E0%A6%B2_%E0%A6%9C%E0%A6%B2%E0%A6%BE%E0%A6%AC%E0%A6%A8%E0%A7%87%E0%A6%B0_%E0%A6%97%E0%A6%BE%E0%A6%9B.jpg'},
      {name: 'Lalakhal', lat: 25.1165, lon: 92.1842, district: 'Sylhet',
        fact: 'Lalakhal, in Jaintiapur upazila, is best known for its beautiful bluish water.',
        image: '/spots/lalakhal.webp', imageAlt: 'The clear blue-green water of Lalakhal in Jaintiapur',
        imageCredit: 'Photo: Nabilsyl, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:%E0%A6%B2%E0%A6%BE%E0%A6%B2%E0%A6%BE%E0%A6%96%E0%A6%BE%E0%A6%B2.png'},
      {name: 'Shah Jalal Dargah', lat: 24.9022, lon: 91.8664, district: 'Sylhet',
        fact: 'The dargah is the shrine and burial place of the 14th-century Sufi saint Shah Jalal. Built around 1500 and added to over the centuries, it is greatly venerated among Bengalis, and its compound includes four mosques.',
        image: '/spots/shah-jalal.webp', imageAlt: 'The Shah Jalal Dargah in Sylhet',
        imageCredit: 'Photo: Robel Parvej, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Shah_Jalal_Mazar_(03).jpg'},
    ],
  },
  {
    id: 'srimangal', name: 'Srimangal', area: 'Moulvibazar, Sylhet Division', lat: 24.3065, lon: 91.7296, district: 'Moulvibazar',
    spots: [
      {name: 'Lawachara National Park', lat: 24.3292, lon: 91.7879, district: 'Moulvibazar',
        fact: 'Lawachara covers about 1,250 hectares of semi-evergreen and mixed deciduous forest inside the larger West Bhanugach Reserved Forest. It was declared a national park on 7 July 1996.',
        image: '/spots/lawachara.webp', imageAlt: 'Forest in Lawachara National Park',
        imageCredit: 'Photo: Pallabkabir, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Life_around_jungle.jpg'},
      {name: 'Madhabpur Lake', lat: 24.2810, lon: 91.8173, district: 'Moulvibazar',
        fact: 'Madhabpur Lake lies inside the Madhabpur tea estate in Kamalganj, Moulvibazar, with hills and forest around it.',
        image: '/spots/madhabpur.webp', imageAlt: 'Madhabpur Lake inside the Madhabpur tea estate',
        imageCredit: 'Photo: Nhasive, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Madhobpur_Lake_(11).JPG'},
      {name: 'Baikka Beel', lat: 24.3502, lon: 91.6993, district: 'Moulvibazar',
        fact: 'Baikka Beel was declared a bird and fish sanctuary in 2003, and fishing and hunting are banned there. A Bangladesh Bird Club count in January 2025 logged 7,870 birds of 38 species.',
        image: '/spots/baikka.webp', imageAlt: 'Sunset over the Baikka Beel wetland',
        imageCredit: 'Photo: Hasan Iqbal from Stockholm, Sweden, CC BY 2.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Sunset_at_Baikka_Beel_(8494903058).jpg'},
    ],
  },
  {
    id: 'sunamganj', name: 'Sunamganj', area: 'Sylhet Division', lat: 25.0658, lon: 91.3950, district: 'Sunamganj',
    spots: [
      {name: 'Tanguar Haor', lat: 25.1484, lon: 91.0549, district: 'Sunamganj',
        fact: 'Tanguar Haor is a wetland of about 100 square kilometres that supports the livelihoods of more than 40,000 people. Bangladesh declared it an Ecologically Critical Area in 1999.',
        image: '/spots/tanguar.webp', imageAlt: 'Tanguar Haor wetland in Sunamganj',
        imageCredit: 'Photo: Abdul Momin, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Tanguar_Haor_1.jpg'},
      {name: 'Niladri Lake, Tekerghat', lat: 25.1969, lon: 91.2131, district: 'Sunamganj',
        fact: 'Niladri was once a limestone quarry. After the mining stopped, the pit slowly filled with water and became the lake you see today. Its official name is Shaheed Siraj Lake.',
        image: '/spots/niladri.webp', imageAlt: 'Niladri Lake, a former limestone quarry in Tekerghat',
        imageCredit: 'Photo: Rocky Masum, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Niladri_Lake.jpg'},
      {name: 'Barek Tila', lat: 25.1922, lon: 91.2509, district: 'Sunamganj',
        fact: 'Barek Tila is a small hill on the Bangladesh–India border, beside the Jadukata River. From the top you can see the Khasia Hills of Meghalaya.',
        image: '/spots/barek-tila.webp', imageAlt: 'The Jadukata River and the hills of Meghalaya seen from Barek Tila',
        imageCredit: 'Photo: Uzzal Mia, CC BY-SA 3.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Barek_Tila,_Jadukata_River.jpg'},
      {name: 'Jadukata River', lat: 25.1085, lon: 91.2437, district: 'Sunamganj',
        fact: 'The Jadukata is a transboundary river that flows between Bangladesh and India and runs through Sunamganj.',
        image: '/spots/jadukata.webp', imageAlt: 'The Jadukata River in Sunamganj',
        imageCredit: 'Photo: Abu Hasan Mehedi, CC BY 2.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Jadukata_River,_Sunamganj_(139046231).jpg'},
    ],
  },
  {
    id: 'dhaka', name: 'Dhaka', area: 'Dhaka Division', lat: 23.8103, lon: 90.4125, district: 'Dhaka',
    spots: [
      {name: 'Lalbagh Fort', lat: 23.7188, lon: 90.3882, district: 'Dhaka',
        fact: 'Lalbagh Fort’s name means “Red Garden”. Prince Muhammad Azam Shah, son of Emperor Aurangzeb, began building it, but work stopped after the death of Shaista Khan’s daughter Pari Bibi, who is buried inside. The fort was never finished.',
        image: '/spots/lalbagh.webp', imageAlt: 'Lalbagh Fort and its garden path in old Dhaka',
        imageCredit: 'Photo: Farha Fawzia Atashi, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:%E0%A6%B2%E0%A6%BE%E0%A6%B2_%E0%A6%95%E0%A7%87%E0%A6%B2%E0%A7%8D%E0%A6%B2%E0%A6%BE%E0%A6%B0_%E0%A6%AE%E0%A6%BE%E0%A6%AF%E0%A6%BC%E0%A6%BE.jpg'},
      {name: 'Ahsan Manzil', lat: 23.7085, lon: 90.4056, district: 'Dhaka',
        fact: 'Ahsan Manzil is a historic palace on the bank of the Buriganga River in Kumartoli. It was the official residence and seat of the Nawab of Dhaka in the late 19th and early 20th centuries.',
        image: '/spots/ahsan.webp', imageAlt: 'The front of Ahsan Manzil',
        imageCredit: 'Photo: Mahbub Hossain Shaheed (mahosha), CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Ahsan_Manzil-Front_View.jpg'},
      {name: 'Curzon Hall', lat: 23.7273, lon: 90.4019, district: 'Dhaka',
        fact: 'Curzon Hall is a British Raj-era building in Shahbagh. Today it is home to the Faculty of Sciences of the University of Dhaka.',
        image: '/spots/curzon.webp', imageAlt: 'Curzon Hall at the University of Dhaka',
        imageCredit: 'Photo: S.M.M.Musabbir Uddin, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Curjon_Hall.jpg'},
      {name: 'Jatiya Sangsad Bhaban', lat: 23.7623, lon: 90.3785, district: 'Dhaka',
        fact: 'The Jatiya Sangsad Bhaban was designed by the architect Louis Kahn, originally for the Parliament of Pakistan. Covering 840,000 square metres, it is one of the largest legislative complexes in the world.',
        image: '/spots/sangsad.webp', imageAlt: 'The Jatiya Sangsad Bhaban, the parliament house of Bangladesh',
        imageCredit: 'Photo: Saiful Aopu & Nahid Sultan, CC BY-SA 3.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:National_Assembly_of_Bangladesh_(10).jpg'},
      {name: 'Panam Nagar, Sonargaon', lat: 23.6558, lon: 90.6033, district: 'Narayanganj',
        fact: 'Panam Nagar traces its origins to the 13th century. It declined in the 17th century, then revived in the 19th when wealthy Hindu merchants rebuilt it as a hub of the cotton cloth trade.',
        image: '/spots/panam.webp', imageAlt: 'Old buildings along the street of Panam Nagar',
        imageCredit: 'Photo: Fahad Faisal, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:%E0%A6%B8%E0%A7%8B%E0%A6%A8%E0%A6%BE%E0%A6%B0%E0%A6%97%E0%A6%BE%E0%A6%81%E0%A6%93_%E0%A6%AA%E0%A6%BE%E0%A6%A8%E0%A6%BE%E0%A6%AE_%E0%A6%A8%E0%A6%97%E0%A6%B0_%E0%A6%AA%E0%A7%81%E0%A6%B0%E0%A6%BE%E0%A6%A4%E0%A6%A8_%E0%A6%B8%E0%A7%8D%E0%A6%A5%E0%A6%BE%E0%A6%AA%E0%A6%A8%E0%A6%BE-2.jpg'},
    ],
  },
  {
    id: 'tangail', name: 'Tangail', area: 'Dhaka Division', lat: 24.2513, lon: 89.9167, district: 'Tangail',
    spots: [
      {name: 'Madhupur National Park', lat: 24.6899, lon: 90.0945, district: 'Tangail',
        fact: 'Madhupur National Park is one of the earliest national parks declared in Bangladesh.',
        image: '/spots/madhupur.webp', imageAlt: 'Forest in Madhupur National Park',
        imageCredit: 'Photo: S.M.Tanim, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Madhupur_forest.jpg'},
      {name: 'Dhanbari', lat: 24.6774, lon: 89.9519, district: 'Tangail',
        fact: 'The Nawabs of Dhanbari were an aristocratic Bengali family of landowners whose estate covered parts of Tangail, Jamalpur, Mymensingh and Pabna. Their old estate is still a tourist attraction.',
        image: '/spots/dhanbari.webp', imageAlt: 'The old Dhanbari zamindar house',
        imageCredit: 'Photo: Ronju65, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:%E0%A6%A7%E0%A6%A8%E0%A6%AC%E0%A6%BE%E0%A6%A1%E0%A6%BC%E0%A7%80_%E0%A6%9C%E0%A6%AE%E0%A6%BF%E0%A6%A6%E0%A6%BE%E0%A6%B0_%E0%A6%AC%E0%A6%BE%E0%A6%A1%E0%A6%BC%E0%A7%80_%E0%A7%A7.jpg'},
      {name: 'Bangabandhu Jamuna Bridge', lat: 24.3895, lon: 89.8201, district: 'Tangail',
        fact: 'Opened in June 1998, the Jamuna Bridge is 4.8 kilometres long, the second longest bridge in Bangladesh. When it was built it was the 11th longest bridge in the world.',
        image: '/spots/jamuna.webp', imageAlt: 'The Jamuna (Bangabandhu) Bridge over the Jamuna River',
        imageCredit: 'Photo: Rohul Amin Khan, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:%E0%A6%AC%E0%A6%99%E0%A7%8D%E0%A6%97%E0%A6%AC%E0%A6%A8%E0%A7%8D%E0%A6%A7%E0%A7%81_%E0%A6%B8%E0%A7%87%E0%A6%A4%E0%A7%816.jpg'},
    ],
  },
  {
    id: 'chittagong', name: 'Chittagong', area: 'Chattogram Division', lat: 22.3569, lon: 91.7832, district: 'Chattogram',
    spots: [
      {name: 'Patenga Sea Beach', lat: 22.2344, lon: 91.7923, district: 'Chattogram',
        fact: 'Patenga lies about 14 kilometres south of Chattogram, near the mouth of the Karnaphuli River, close to the Naval Academy and the city’s airport.',
        image: '/spots/patenga.webp', imageAlt: 'Sunset at Patenga Sea Beach',
        imageCredit: 'Photo: Ziaul Hoque, CC BY 2.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Sunset_at_Patenga_beach.jpg'},
      {name: 'Foy\u2019s Lake', lat: 22.3735, lon: 91.7880, district: 'Chattogram',
        fact: 'Foy’s Lake is man-made. It was created in 1924 by damming a stream from the northern hills to supply water to the residents of the railway colony, and it is named after Mr. Foy, a railway engineer.',
        image: '/spots/foys.webp', imageAlt: 'Foy’s Lake in Chittagong',
        imageCredit: 'Photo: Ctg4Rahat, CC0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Foy%27s_Lake_2_by_Rahat.jpg'},
      {name: 'Batali Hill', lat: 22.3441, lon: 91.8134, district: 'Chattogram',
        fact: 'Batali Hill is the highest hill in Chittagong city, about 280 feet tall. An eternal flame, the Shikha Onirban, burns there in memory of the martyrs of the Liberation War.',
        image: '/spots/batali.webp', imageAlt: 'Batali Hill in Chittagong',
        imageCredit: 'Photo: Mehediabedin, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Batali_Hill_01.jpg'},
      {name: 'Ethnological Museum', lat: 22.3280, lon: 91.8151, district: 'Chattogram',
        fact: 'The Ethnological Museum is the only ethnological museum in Bangladesh. Its displays tell the history of the country’s tribal people.',
        image: '/spots/ethno.webp', imageAlt: 'The entrance of the Ethnological Museum in Agrabad',
        imageCredit: 'Photo: Moheen Reeyad, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Entrance_of_Ethnological_Museum_(03).jpg'},
      {name: 'War Cemetery', lat: 22.3572, lon: 91.8287, district: 'Chattogram',
        fact: 'The Chittagong Commonwealth War Cemetery is looked after by the Commonwealth War Graves Commission.',
        image: '/spots/war-cem.webp', imageAlt: 'The Chittagong War Cemetery',
        imageCredit: 'Photo: Noor foysal kaium, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:War_cemetery,_Chattogram_04.jpg'},
    ],
  },
  {
    id: 'coxs-bazar', name: 'Cox\u2019s Bazar', area: 'Chattogram Division', lat: 21.4272, lon: 92.0058, district: 'Cox\'s Bazar',
    spots: [
      {name: 'Cox\u2019s Bazar & Laboni Beach', lat: 21.4296, lon: 91.9756, district: 'Cox\'s Bazar',
        fact: 'Cox’s Bazar Beach runs for about 120 kilometres and is described as the longest natural sea beach in Asia.',
        image: '/spots/coxs.webp', imageAlt: 'Dusk at Cox’s Bazar sea beach',
        imageCredit: 'Photo: Syedhasibulhasan, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:A_dusk_at_Cox%27s_Bazar_sea_beach.jpg'},
      {name: 'Himchari National Park', lat: 21.3535, lon: 92.0475, district: 'Cox\'s Bazar',
        fact: 'Himchari National Park covers about 1,729 hectares of mixed evergreen forest on hills beside the Bay of Bengal. It was declared a protected area in 1980.',
        image: '/spots/himchari.webp', imageAlt: 'Hills and forest in Himchari National Park',
        imageCredit: 'Photo: Tanvir Rahat, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Himchari_National_Park,_Cox%27s_Bazar,_Bangladesh_25.jpg'},
      {name: 'Inani', lat: 21.1507, lon: 92.0859, district: 'Cox\'s Bazar',
        fact: 'Inani is an 18-kilometre beach in Ukhia, known for its coral stones. They look black and green, and they are very sharp.',
        image: '/spots/inani.webp', imageAlt: 'Sunset at Inani sea beach',
        imageCredit: 'Photo: Fatima.nisha, CC BY-SA 4.0, Wikimedia Commons', imageCreditHref: 'https://commons.wikimedia.org/wiki/File:Sunset_at_the_Inani_sea_beach_Cox%27s_bazar.jpg'},
    ],
  },
];

export type Playlist = {name: string; description: string; href: string; embed?: string};
/** Playlists: add {name, description, href} (and optionally a Spotify/YouTube embed URL). */
export const playlists: Playlist[] = [];

export type Artist = {name: string; image?: string; link?: string; note?: string};
/** Artists I love, shown on the Music page. Add them in /admin with the search. */
export const favartists: Artist[] = [];

export type Genre = {name: string; image?: string; note?: string};
/** Genres I love, shown on the Music page. */
export const favgenres: Genre[] = [];

export type Song = {title: string; artist: string; image?: string; link?: string; note?: string};
/** My favourite songs: the ones I come back to. */
export const favsongs: Song[] = [];
/** Songs I have listened to. */
export const listened: Song[] = [];
/** What I am listening to right now. */
export const nowplaying: Song[] = [];
/** My favourite albums (title = the album, artist = who made it). */
export const favalbums: Song[] = [];

export type Watched = {title: string; year?: string; kind: 'series' | 'movie'; poster?: string; rating?: number; note?: string; link?: string; watchedOn?: string};
/** Series and movies I have watched: add {title, year, kind, note}. */
export const watched: Watched[] = [];

export type Game = {title: string; platform?: string; note?: string; cover?: string};
/** Video games I play: add {title, platform, note}. */
export const games: Game[] = [];

export type SetupPart = {part: string; name: string; detail?: string; group?: string; image?: string; imageAlt?: string};
/** My PC, part by part, shown on the My Setup page (/setup). Editable in /admin. */
export const setup: SetupPart[] = [
  {part: 'Case', group: 'PC Components', name: 'NZXT Flow', detail: 'White', image: '/setup/case.webp', imageAlt: 'NZXT H5 Flow case in white'},
  {part: 'CPU', group: 'PC Components', name: 'AMD Ryzen 5 5600G', detail: '6 cores / 12 threads · Radeon Graphics', image: '/setup/cpu.webp', imageAlt: 'AMD Ryzen 5 5600G processor'},
  {part: 'GPU', group: 'PC Components', name: 'NVIDIA GeForce RTX 3060', detail: '12GB GDDR6 VRAM · EVGA', image: '/setup/gpu.webp', imageAlt: 'EVGA GeForce RTX 3060 XC graphics card with two fans'},
  {part: 'Motherboard', group: 'PC Components', name: 'MSI B550M PRO-VDH WIFI', detail: 'MS-7C95 · AM4 · Micro-ATX', image: '/setup/motherboard.webp', imageAlt: 'MSI B550M PRO-VDH WIFI motherboard and its box'},
  {part: 'RAM', group: 'PC Components', name: '32GB DDR4-3200', detail: '16GB G.Skill Ripjaws V + 2 × 8GB Corsair Vengeance RGB Pro', image: '/setup/ram.webp', imageAlt: 'G.Skill Ripjaws V and Corsair Vengeance RGB Pro memory'},
  {part: 'Storage', group: 'PC Components', name: 'Samsung 970 EVO Plus', detail: '500GB NVMe M.2 SSD', image: '/setup/storage.webp', imageAlt: 'Samsung 970 EVO Plus 500GB NVMe M.2 SSD'},
  {part: 'CPU Cooler', group: 'PC Components', name: 'DeepCool White Tower Cooler', image: '/setup/cooler.webp', imageAlt: 'DeepCool white single-tower CPU cooler'},
  {part: 'Operating System', group: 'PC Components', name: 'Windows 11 Pro', image: '/setup/os.png', imageAlt: 'Windows 11 logo'},
  {part: 'Phone', group: 'Phones', name: 'iPhone 16 Pro', detail: 'US model · 128GB · Black', image: '/setup/iphone.webp', imageAlt: 'iPhone 16 Pro in black titanium, back and side'},
  {part: 'Secondary Phone', group: 'Phones', name: 'Redmi K20 Pro', detail: 'Global variant · 6GB RAM · 64GB · Blue', image: '/setup/redmi.webp', imageAlt: 'Redmi K20 Pro in blue, front'},
  {part: 'Laptop', group: 'Laptop', name: 'ASUS TUF F15', detail: 'Intel CPU · 16GB RAM · NVIDIA GeForce RTX 3050 4GB', image: '/setup/laptop.webp', imageAlt: 'ASUS TUF Gaming F15 laptop'},
  {part: 'Keyboard', group: 'Peripherals', name: 'Dareu FLEX75', detail: '75% hot-swappable gasket keyboard · Bluetooth, 2.4G and USB-C · White', image: '/setup/keyboard.webp', imageAlt: 'Dareu FLEX75 75% gasket keyboard in white'},
  {part: 'Mouse', group: 'Peripherals', name: 'VXE R1 SE+', detail: 'Ultra-light wireless gaming mouse · White', image: '/setup/mouse.webp', imageAlt: 'VXE R1 SE+ wireless gaming mouse in white'},
];

export type Post = {
  title: string; kind?: string; date?: string; excerpt?: string; body?: string; link?: string;
};
/**
 * My writing: random pieces and blog posts, shown on the Writing page (/interests/writing). Add them in /admin ("Writing").
 * The body is plain text: a blank line starts a new paragraph; "## Heading", "> quote", "- list item", "---" for a divider,
 * and **bold**, *italic*, `code` and [links](https://example.com) work inside a paragraph.
 */
export const writing: Post[] = [];

export type Meme = {src: string; title: string; note?: string};
/** Memes I like, shown on the Memes page (/interests/memes). Add {src, title, note}; editable in /admin. */
export const memes: Meme[] = [
  {src: '/memes/drake-pair-programming.webp', title: 'Pair programming, 2026 edition'},
  {src: '/memes/this-is-fine-friday.webp', title: 'Friday deploys'},
  {src: '/memes/spongebob-assignment.webp', title: 'Starting early, a story'},
  {src: '/memes/disaster-css.webp', title: 'One small CSS change'},
  {src: '/memes/skeleton-group-project.webp', title: 'Group project energy'},
  {src: '/memes/absolute-cinema-div.webp', title: 'Centering the div'},
  {src: '/memes/yelling-works-on-my-machine.webp', title: 'Works on my machine'},
];

export type Photo = {
  src: string; title: string; alt?: string; category?: string; place?: string; date?: string; camera?: string; note?: string;
  width?: number; height?: number;
};
/** Shots I have taken, shown on the Photography page (/interests/photography). Add {src, title, ...}; editable in /admin. */
export const photos: Photo[] = [
  {src: '/photos/liquid-gold.webp', title: 'Liquid Gold', alt: 'Sunset light breaking into gold ripples on dark water', category: 'Nature', place: 'Niladri Lake, Sunamganj', note: 'Gold never sits still; it only looks precious when it catches the light. The lake was just water for most of the day, and a few minutes of sunset made it priceless. Most of life is that: ordinary until the angle changes.', width: 1600, height: 2000},
  {src: '/photos/the-lone-watch.webp', title: 'The Lone Watch', alt: 'A crow silhouetted on a power line against an overcast sky', category: 'Nature', place: 'Sunamganj Highway, Sunamganj', note: 'A crow on a wire, looking at the world like it owns the view. Whoever has the best seat is rarely the one working the hardest. Sometimes the wisest move is to sit still, watch the traffic of everyone else\'s panic, and not be in a hurry.', width: 1600, height: 2000},
  {src: '/photos/after-hours.webp', title: 'After Hours', alt: 'A red neon sign blurred behind a rain-covered window at night', category: 'Night', place: 'Tanguar Haor, Sunamganj', note: 'Through a rain-soaked window, a sign you could read perfectly well by day becomes pure feeling. A little blur makes things beautiful. Perhaps clarity is overrated, and the best moments are the ones we can only half make out.', width: 1600, height: 2000},
  {src: '/photos/911.webp', title: '911', alt: 'An airliner passing overhead between clouds and a concrete tower', category: 'Architecture', place: 'BRAC University, Dhaka', note: 'A plane flies past a building that hasn\'t moved in years, and both think they\'re the important one. Some of us are built to go places, others to be the ground someone leaves from. Neither can do without the other.', width: 1600, height: 2000},
];

export type Learning = {title: string; note?: string; tags: string[]};
/** Things I am learning right now. Editable in /admin. */
export const learning: Learning[] = [
  {
    title: 'Agentic development',
    note: 'Building software with AI coding agents and multi-agent workflows, and learning where human review still matters most.',
    tags: ['Claude Code', 'AI agents', 'Prompting'],
  },
  {
    title: 'Deep learning for medical imaging',
    note: 'Multimodal models for thoracic disease diagnosis, from my thesis to ongoing research at ELITE Research Lab.',
    tags: ['PyTorch', 'Medical imaging', 'Multimodal fusion'],
  },
  {
    title: 'NLP and language models',
    note: 'Text representations, retrieval-augmented generation and LLM-powered apps.',
    tags: ['NLP', 'RAG', 'LangChain'],
  },
  {
    title: 'Web motion and design systems',
    note: 'Craft behind the interface: this portfolio is my playground for design-system components, smooth scrolling and animation.',
    tags: ['Astryx', 'GSAP', 'Lenis'],
  },
];
