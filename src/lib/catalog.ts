import {
  CertificateRecord,
  FaqItem,
  InternshipDomain,
  LiveSession,
  PricingTier,
} from "./types";

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "certificate",
    name: "Certificate & Project",
    tagline: "Build a real-world project with an official offer letter and verified certificate.",
    originalPrice: 999,
    price: 499,
    includesMentorship: false,
    includesLiveClasses: false,
    includesReportKit: false,
    includesLor: false,
    features: [
      "Real-world software project & milestones",
      "QR-verifiable Completion Certificate",
      "Official Internship Offer Letter (PDF)",
      "GitHub portfolio & README guidelines",
      "Public verification link for colleges & recruiters",
      "Community support via WhatsApp & Discord",
    ],
    ctaLabel: "Select ₹499 Plan",
  },
  {
    id: "project",
    name: "Career Starter",
    badge: "Most Popular",
    tagline: "Everything in ₹499 plus resume building and a 1-on-1 mock interview.",
    originalPrice: 1999,
    price: 999,
    highlighted: true,
    includesMentorship: true,
    includesLiveClasses: false,
    includesReportKit: true,
    includesLor: false,
    features: [
      "Everything in Certificate & Project (₹499)",
      "ATS-friendly Resume Review & Building",
      "1-on-1 Mock Technical & HR Interview",
      "Detailed interview feedback & action plan",
      "Project & GitHub profile review",
    ],
    ctaLabel: "Select ₹999 Plan",
  },
  {
    id: "comprehensive",
    name: "Industry Pro",
    badge: "Best Value",
    tagline: "Everything in ₹999 plus video on demand and direct industry expert reach.",
    originalPrice: 3999,
    price: 1999,
    includesMentorship: true,
    includesLiveClasses: true,
    includesReportKit: true,
    includesLor: true,
    features: [
      "Everything in Career Starter (₹999)",
      "Video on Demand — Full Recorded Library",
      "Industry People Reach — Expert & Mentor Connect",
      "Direct career guidance & referral readiness",
      "Signed Letter of Recommendation (LOR)",
      "Priority support & fast-track verification",
    ],
    ctaLabel: "Select ₹1999 Plan",
  },
];

export const INTERNSHIP_DOMAINS: InternshipDomain[] = [
  {
    slug: "full-stack-web-development",
    title: "Full Stack Web Development",
    shortTitle: "Full Stack Web",
    category: "Web Development",
    level: "Beginner to Intermediate",
    badge: "Trending",
    summary: "Build production web apps using React, Next.js, Node.js, REST APIs, and modern databases.",
    description:
      "Master end-to-end web engineering by shipping real applications with responsive UIs, authentication, database modeling, and cloud deployment.",
    skills: ["HTML/CSS", "TypeScript", "React / Next.js", "Node.js", "REST APIs", "Firestore / SQL", "Git & GitHub"],
    tools: ["VS Code", "Next.js", "Tailwind CSS", "Firebase / Postgres", "Postman", "Vercel"],
    durations: ["15 Days", "1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "Responsive SaaS Landing Page & Auth Flow", description: "Design a multi-section product landing page with form validation and auth UI.", difficulty: "Starter" },
      { title: "Task & Team Workspace Manager", description: "Build a CRUD Kanban workspace with filters, roles, and persistent database storage.", difficulty: "Core" },
      { title: "Full-Stack E-Learning / Booking Portal", description: "Ship a complete deployed app with student/admin dashboards and API routes.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "Modern Frontend & Responsive UI", topics: ["Semantic HTML5 & Tailwind CSS", "TypeScript essentials", "React components, state & hooks"] },
      { week: "Week 2", title: "App Router, Routing & Forms", topics: ["Next.js App Router architecture", "Client vs Server Components", "Validation & accessible UI patterns"] },
      { week: "Week 3", title: "Backend APIs & Database Design", topics: ["REST API endpoints", "Firestore / relational schema modeling", "Authentication & role-based guards"] },
      { week: "Week 4", title: "Deployment, Review & Viva Prep", topics: ["Git workflows & PR reviews", "Production deployment on Vercel", "Capstone walkthrough & report prep"] },
    ],
    liveSessionsCount: 8,
    enrolledCount: 412,
    accentColor: "indigo",
    iconName: "Layers",
  },
  {
    slug: "frontend-react-nextjs",
    title: "Frontend Development (React & Next.js)",
    shortTitle: "Frontend Dev",
    category: "Web Development",
    level: "Beginner",
    summary: "Craft fast, accessible, responsive web interfaces using modern React, Next.js, and Tailwind CSS.",
    description:
      "Go beyond static pages with reusable design systems, state management, API integration, animations, and Lighthouse performance optimization.",
    skills: ["HTML5", "CSS3 / Tailwind", "JavaScript ES6+", "React 19", "Next.js", "Responsive Design", "Accessibility"],
    tools: ["VS Code", "React DevTools", "Figma", "Tailwind CSS", "GitHub", "Vercel"],
    durations: ["15 Days", "1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "Developer Portfolio with Dark Mode", description: "Create a clean, SEO-ready portfolio with smooth section navigation and contact form.", difficulty: "Starter" },
      { title: "Interactive Analytics Dashboard", description: "Consume mock/live REST APIs to display KPIs, filters, and responsive tables.", difficulty: "Core" },
      { title: "Multi-Page EdTech Storefront", description: "Build a filterable course catalog, detail views, cart drawer, and polished checkout UI.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "HTML, Modern CSS & Layout Systems", topics: ["Flexbox & CSS Grid mastery", "Tailwind CSS utility workflow", "Mobile-first responsive design"] },
      { week: "Week 2", title: "JavaScript & React Fundamentals", topics: ["Async/await & ES6 modules", "Props, state, effects & custom hooks", "Component composition"] },
      { week: "Week 3", title: "API Integration & UI Architecture", topics: ["Fetching data & loading/error states", "Form handling & search filtering", "Reusable component libraries"] },
      { week: "Week 4", title: "Performance, Hosting & Portfolio", topics: ["Core Web Vitals basics", "SEO metadata & open graph tags", "Live demo deployment & mentor review"] },
    ],
    liveSessionsCount: 6,
    enrolledCount: 289,
    accentColor: "blue",
    iconName: "Layout",
  },
  {
    slug: "backend-nodejs-apis",
    title: "Backend Engineering (Node.js & APIs)",
    shortTitle: "Backend & APIs",
    category: "Backend & Cloud",
    level: "Intermediate",
    summary: "Architect scalable REST APIs, authentication systems, databases, and server-side business logic.",
    description:
      "Learn how production backends stay fast, secure, and reliable through structured API design, JWT/session security, validation, and testing.",
    skills: ["Node.js", "Express / Next API", "REST Design", "JWT & OAuth", "Databases", "Error Handling", "API Security"],
    tools: ["Node.js", "Postman", "PostgreSQL / Firestore", "Docker Basics", "GitHub Actions"],
    durations: ["1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "URL Shortener & Click Analytics API", description: "Design short-code generation, redirects, and rate-limited analytics endpoints.", difficulty: "Starter" },
      { title: "Role-Based Auth & User Service", description: "Implement signup, login, password hashing, refresh tokens, and RBAC middleware.", difficulty: "Core" },
      { title: "Ticket & Issue Tracking Backend", description: "Deliver documented CRUD APIs with pagination, filtering, audit logs, and Swagger specs.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "HTTP, Node.js Runtime & Express", topics: ["Request/response lifecycle", "Modular router/controller pattern", "Environment configuration"] },
      { week: "Week 2", title: "Data Modeling & Queries", topics: ["SQL vs NoSQL tradeoffs", "Indexing & query optimization", "Transactions & validation"] },
      { week: "Week 3", title: "Authentication & Security", topics: ["Hashing, JWT & RBAC", "CORS, rate limiting & input sanitization", "Webhook & idempotency basics"] },
      { week: "Week 4", title: "Testing, Docs & Deployment", topics: ["Postman test suites", "OpenAPI documentation", "Cloud deployment & monitoring"] },
    ],
    liveSessionsCount: 8,
    enrolledCount: 194,
    accentColor: "slate",
    iconName: "Server",
  },
  {
    slug: "python-programming",
    title: "Python Programming & Automation",
    shortTitle: "Python Dev",
    category: "Backend & Cloud",
    level: "Beginner",
    badge: "Beginner Friendly",
    summary: "Master core Python, OOP, scripting, web scraping, APIs, and practical automation utilities.",
    description:
      "Build strong programming fundamentals with clean Pythonic code, CLI tools, file/Excel automation, and FastAPI/Flask mini-services.",
    skills: ["Python 3", "OOP", "File Handling", "APIs & JSON", "Automation", "FastAPI / Flask", "Unit Testing"],
    tools: ["Python 3.12", "VS Code", "Pytest", "FastAPI", "Git"],
    durations: ["15 Days", "1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "Automated Expense Tracker CLI", description: "Track categories, budgets, and monthly CSV summaries from the command line.", difficulty: "Starter" },
      { title: "PDF / CSV Report Generator Bot", description: "Ingest messy spreadsheets, validate rows, and produce clean PDF reports.", difficulty: "Core" },
      { title: "FastAPI Job Board Microservice", description: "Create a typed Python REST service with validation, filtering, and automated tests.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "Core Python & Problem Solving", topics: ["Data structures & comprehensions", "Functions & error handling", "Virtual environments & pip"] },
      { week: "Week 2", title: "OOP & File Automation", topics: ["Classes, dataclasses & modules", "Working with CSV, Excel & PDFs", "Regex & parsing"] },
      { week: "Week 3", title: "APIs & Web Services", topics: ["Consuming APIs with requests/httpx", "Building endpoints with FastAPI", "Pydantic validation"] },
      { week: "Week 4", title: "Testing, Packaging & Capstone", topics: ["Writing pytest suites", "CLI packaging & README docs", "Final code review"] },
    ],
    liveSessionsCount: 6,
    enrolledCount: 356,
    accentColor: "emerald",
    iconName: "Terminal",
  },
  {
    slug: "data-science-analytics",
    title: "Data Science & Analytics",
    shortTitle: "Data Science",
    category: "Data & AI",
    level: "Beginner to Intermediate",
    summary: "Analyze real datasets with Python, Pandas, NumPy, SQL, EDA, and executive dashboards.",
    description:
      "Turn raw datasets into actionable business decisions through cleaning, statistical analysis, storytelling visualizations, and KPI dashboards.",
    skills: ["Python", "Pandas", "NumPy", "SQL", "EDA", "Data Visualization", "Statistics"],
    tools: ["Jupyter Notebook", "Google Colab", "Matplotlib / Seaborn", "Power BI / Plotly", "SQLite"],
    durations: ["1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "E-Commerce Sales EDA Report", description: "Clean transactional data and uncover seasonality, cohorts, and top SKUs.", difficulty: "Starter" },
      { title: "Customer Churn Analysis Dashboard", description: "Combine SQL queries and visual charts to identify churn risk drivers.", difficulty: "Core" },
      { title: "End-to-End Business Intelligence Study", description: "Deliver a full analytical notebook, interactive dashboard, and executive slide deck.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "Data Wrangling with Pandas", topics: ["Loading, filtering & grouping data", "Handling missing values & outliers", "Feature formatting"] },
      { week: "Week 2", title: "SQL for Analytics", topics: ["Joins, CTEs & window functions", "KPI aggregation queries", "Connecting SQL with Python"] },
      { week: "Week 3", title: "Statistics & Visualization", topics: ["Descriptive stats & hypothesis testing", "Seaborn, Matplotlib & Plotly", "Chart storytelling best practices"] },
      { week: "Week 4", title: "Dashboards & Presentation", topics: ["Building an interactive KPI view", "Executive summary framing", "Mentor review & report kit"] },
    ],
    liveSessionsCount: 8,
    enrolledCount: 248,
    accentColor: "cyan",
    iconName: "BarChart3",
  },
  {
    slug: "ai-machine-learning",
    title: "AI & Machine Learning",
    shortTitle: "AI & ML",
    category: "Data & AI",
    level: "Intermediate",
    badge: "High Demand",
    summary: "Train supervised models, evaluate metrics, and build practical LLM-powered AI apps.",
    description:
      "Bridge classic machine learning with modern applied AI—feature engineering, Scikit-learn pipelines, evaluation, and deploying inference APIs.",
    skills: ["Python", "Scikit-learn", "Feature Engineering", "Classification/Regression", "NLP Basics", "Prompt & RAG Concepts", "Model Serving"],
    tools: ["Google Colab", "Jupyter", "Scikit-learn", "Streamlit / FastAPI", "Hugging Face"],
    durations: ["1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "House Price / Salary Predictor", description: "Build a regression pipeline with cross-validation and feature importance plots.", difficulty: "Starter" },
      { title: "Resume Screening & NLP Classifier", description: "Use TF-IDF and classification models to match resumes against job descriptions.", difficulty: "Core" },
      { title: "AI Study Assistant Web App", description: "Wrap a trained model or LLM workflow into an interactive deployed web interface.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "ML Workflow & Preprocessing", topics: ["Train/test splits & leakage prevention", "Scaling, encoding & pipelines", "Baseline models"] },
      { week: "Week 2", title: "Supervised Learning Algorithms", topics: ["Regression & classification models", "Tree ensembles (Random Forest, XGBoost)", "Hyperparameter tuning"] },
      { week: "Week 3", title: "NLP & Applied GenAI", topics: ["Text vectorization & sentiment tasks", "Embeddings & RAG architecture", "Evaluation metrics"] },
      { week: "Week 4", title: "Deployment & Ethics", topics: ["Serving predictions via FastAPI/Streamlit", "Bias & error analysis", "Capstone demo day"] },
    ],
    liveSessionsCount: 8,
    enrolledCount: 304,
    accentColor: "violet",
    iconName: "BrainCircuit",
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development (Flutter / React Native)",
    shortTitle: "Mobile Apps",
    category: "Mobile & App",
    level: "Beginner to Intermediate",
    summary: "Build cross-platform Android & iOS apps with smooth navigation, APIs, and local state.",
    description:
      "Learn mobile-first architecture, responsive layouts, offline persistence, push-ready flows, and publishing fundamentals for cross-platform apps.",
    skills: ["Flutter / React Native", "Navigation", "State Management", "REST Integration", "Firebase Auth", "Mobile UI"],
    tools: ["VS Code", "Android Emulator / Expo Go", "Firebase", "GitHub"],
    durations: ["1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "Habit & Focus Tracker App", description: "Build local-storage streaks, reminders UI, and clean progress charts.", difficulty: "Starter" },
      { title: "Campus Events & Notes App", description: "Integrate Firebase auth, real-time feed, search, and bookmarking.", difficulty: "Core" },
      { title: "Cross-Platform Food / Task Companion", description: "Complete multi-screen mobile app with state management and live backend sync.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "Mobile UI & Layouts", topics: ["Widgets/components & flexbox", "Theme tokens & icons", "Responsive screen scaling"] },
      { week: "Week 2", title: "Navigation & State", topics: ["Stack, tab & drawer navigation", "Local state & context/provider", "Forms & validation"] },
      { week: "Week 3", title: "APIs & Firebase Integration", topics: ["Async fetches & pull-to-refresh", "Auth & cloud database sync", "Offline caching basics"] },
      { week: "Week 4", title: "Testing & Build Packaging", topics: ["Debugging on device/emulator", "Release APK build checklist", "Final app presentation"] },
    ],
    liveSessionsCount: 6,
    enrolledCount: 162,
    accentColor: "amber",
    iconName: "Smartphone",
  },
  {
    slug: "java-spring-boot",
    title: "Java & Spring Boot Development",
    shortTitle: "Java Spring",
    category: "Backend & Cloud",
    level: "Beginner to Intermediate",
    summary: "Develop enterprise-ready Java backends using OOP, Collections, Spring Boot, and JPA.",
    description:
      "A placement-focused track built around core Java fundamentals, clean layered architecture, Spring Data JPA, and secure RESTful APIs.",
    skills: ["Core Java", "OOP & Collections", "Spring Boot", "Spring Data JPA", "MySQL/PostgreSQL", "REST APIs", "Maven"],
    tools: ["IntelliJ / VS Code", "JDK 21", "Postman", "PostgreSQL", "Git"],
    durations: ["1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "Student Library Management System", description: "Console/API system demonstrating OOP, collections, and clean exception handling.", difficulty: "Starter" },
      { title: "Employee Directory REST Service", description: "Layered Spring Boot API with DTOs, validation, and JPA repositories.", difficulty: "Core" },
      { title: "Online Banking / Booking API Platform", description: "Secure multi-entity Spring Boot service with pagination and role-based endpoints.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "Core Java & OOP Mastery", topics: ["Classes, interfaces & polymorphism", "Collections framework & Streams", "Exception handling"] },
      { week: "Week 2", title: "Spring Boot Essentials", topics: ["Dependency injection & IoC", "REST controllers & DTOs", "Global exception handlers"] },
      { week: "Week 3", title: "Persistence with JPA & SQL", topics: ["Entity relationships", "JPQL & pagination", "Database migrations"] },
      { week: "Week 4", title: "Security, Testing & Review", topics: ["Spring Security intro", "Unit testing with JUnit/Mockito", "Placement interview prep"] },
    ],
    liveSessionsCount: 8,
    enrolledCount: 221,
    accentColor: "rose",
    iconName: "Coffee",
  },
  {
    slug: "cybersecurity-fundamentals",
    title: "Cybersecurity & Ethical Hacking Basics",
    shortTitle: "Cybersecurity",
    category: "Security & QA",
    level: "Beginner",
    summary: "Understand OWASP Top 10, network security, vulnerability assessment, and defensive hardening.",
    description:
      "Gain practical defensive & ethical security skills inside safe lab environments—threat modeling, web security testing, and incident hygiene.",
    skills: ["Networking Basics", "Linux CLI", "OWASP Top 10", "Web App Security", "Threat Modeling", "Security Reporting"],
    tools: ["OWASP Juice Shop (Local Lab)", "Burp Suite Community", "Wireshark", "Nmap (Authorized Lab)"],
    durations: ["15 Days", "1 Month", "2 Months"],
    projects: [
      { title: "HTTP Headers & Auth Audit Checklist", description: "Analyze a sample demo app and produce a prioritized hardening checklist.", difficulty: "Starter" },
      { title: "OWASP Top 10 Lab Walkthrough", description: "Document XSS, SQLi, and broken access control root causes and code fixes.", difficulty: "Core" },
      { title: "Vulnerability Assessment Report", description: "Write an industry-format security assessment with CVSS ratings and remediation.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "Security Foundations & Networking", topics: ["CIA triad & TCP/IP basics", "DNS, TLS & HTTP security headers", "Linux command line"] },
      { week: "Week 2", title: "Web Application Security", topics: ["Injection & XSS prevention", "Auth & session pitfalls", "Access control reviews"] },
      { week: "Week 3", title: "Tools & Safe Lab Practice", topics: ["Intercepting traffic in Burp", "Packet inspection basics", "Recon methodology (authorized labs)"] },
      { week: "Week 4", title: "Reporting & Remediation", topics: ["Executive vs technical findings", "Secure coding guidelines", "Capstone audit presentation"] },
    ],
    liveSessionsCount: 6,
    enrolledCount: 175,
    accentColor: "slate",
    iconName: "ShieldCheck",
  },
  {
    slug: "cloud-devops-essentials",
    title: "Cloud Computing & DevOps Essentials",
    shortTitle: "Cloud & DevOps",
    category: "Backend & Cloud",
    level: "Intermediate",
    summary: "Containerize apps with Docker, automate CI/CD via GitHub Actions, and deploy reliably.",
    description:
      "Learn the modern shipping pipeline from local commit to monitored production—Linux, Git workflows, Dockerfiles, CI/CD, and cloud fundamentals.",
    skills: ["Linux", "Git & GitHub", "Docker", "CI/CD Pipelines", "Cloud Architecture", "Monitoring"],
    tools: ["Docker", "GitHub Actions", "Nginx", "Vercel / Render / AWS Free Tier"],
    durations: ["1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "Multi-Stage Dockerized Web App", description: "Package a full-stack app into lightweight, secure Docker images.", difficulty: "Starter" },
      { title: "Automated CI/CD Build & Test Pipeline", description: "Configure GitHub Actions for linting, tests, and automated preview builds.", difficulty: "Core" },
      { title: "Production Deployment & Uptime Kit", description: "Ship a containerized stack with reverse proxy, env management, and health checks.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "Linux, Shell & Networking", topics: ["Processes, permissions & SSH", "Bash scripting essentials", "Reverse proxies & DNS"] },
      { week: "Week 2", title: "Docker & Containers", topics: ["Writing optimized Dockerfiles", "Docker Compose multi-service setups", "Volumes & networking"] },
      { week: "Week 3", title: "CI/CD with GitHub Actions", topics: ["Automated tests & lint gates", "Container build & publish", "Secrets management"] },
      { week: "Week 4", title: "Cloud Deployment & Observability", topics: ["Cloud compute/storage overview", "Structured logs & alerts", "Final pipeline demo"] },
    ],
    liveSessionsCount: 6,
    enrolledCount: 138,
    accentColor: "blue",
    iconName: "Cloud",
  },
  {
    slug: "ui-ux-product-design",
    title: "UI/UX & Product Design",
    shortTitle: "UI/UX Design",
    category: "Design",
    level: "Beginner",
    summary: "Design wireframes, Figma component systems, interactive prototypes, and UX case studies.",
    description:
      "Build a strong product design portfolio grounded in user research, visual hierarchy, accessibility contrast, and developer-ready handoff.",
    skills: ["User Research", "Wireframing", "Figma", "Design Systems", "Prototyping", "UX Case Studies"],
    tools: ["Figma", "FigJam", "Contrast Checker", "Notion"],
    durations: ["15 Days", "1 Month", "2 Months"],
    projects: [
      { title: "Mobile App Redesign Audit", description: "Identify usability issues in an existing flow and propose improved wireframes.", difficulty: "Starter" },
      { title: "Reusable Figma Design System", description: "Build tokens, typography scale, buttons, cards, and form variants with auto-layout.", difficulty: "Core" },
      { title: "End-to-End SaaS Product Case Study", description: "Deliver research insights, high-fidelity screens, prototype, and portfolio case study.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "UX Foundations & Research", topics: ["Empathy mapping & user flows", "Information architecture", "Low-fidelity wireframing"] },
      { week: "Week 2", title: "Visual Design & Figma Mastery", topics: ["Auto-layout & responsive frames", "Typography & color systems", "WCAG accessibility"] },
      { week: "Week 3", title: "Design Systems & Prototyping", topics: ["Component variants & tokens", "Interactive micro-flows", "Usability testing"] },
      { week: "Week 4", title: "Handoff & Portfolio Case Study", topics: ["Dev-ready specs & redlines", "Storytelling your design decisions", "Portfolio review"] },
    ],
    liveSessionsCount: 5,
    enrolledCount: 205,
    accentColor: "rose",
    iconName: "Palette",
  },
  {
    slug: "software-testing-qa",
    title: "Software Testing & QA Automation",
    shortTitle: "Testing & QA",
    category: "Security & QA",
    level: "Beginner",
    summary: "Write test plans, automate API & E2E browser checks with Playwright, and report bugs clearly.",
    description:
      "Learn both manual QA discipline and modern automation frameworks to catch regressions early and ship dependable software.",
    skills: ["Test Planning", "Manual QA", "Bug Reporting", "API Testing", "Playwright / Selenium", "CI Integration"],
    tools: ["Playwright", "Postman", "GitHub Actions", "Jira / Linear"],
    durations: ["15 Days", "1 Month", "2 Months"],
    projects: [
      { title: "Structured Test Plan & Bug Suite", description: "Author test cases, edge cases, and reproducible defect reports for a web app.", difficulty: "Starter" },
      { title: "Automated Postman API Collection", description: "Build schema, status, and negative-path assertions across CRUD endpoints.", difficulty: "Core" },
      { title: "Playwright E2E Regression Suite", description: "Automate login, search, and form workflows with HTML reporting in CI.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "QA Mindset & Test Design", topics: ["STLC & test pyramids", "Boundary value & equivalence testing", "High-signal bug reports"] },
      { week: "Week 2", title: "API Testing with Postman", topics: ["Environment variables & scripts", "Negative & auth testing", "Automated collection runs"] },
      { week: "Week 3", title: "UI Automation with Playwright", topics: ["Reliable locators & assertions", "Page Object Model", "Screenshots & traces"] },
      { week: "Week 4", title: "CI Execution & Reporting", topics: ["Running suites in GitHub Actions", "Flaky test triage", "QA capstone review"] },
    ],
    liveSessionsCount: 5,
    enrolledCount: 147,
    accentColor: "emerald",
    iconName: "CheckSquare",
  },
  {
    slug: "generative-ai-llm-apps",
    title: "Generative AI & LLM Applications",
    shortTitle: "GenAI & LLMs",
    category: "Data & AI",
    level: "Intermediate",
    badge: "New",
    summary: "Build production AI agents, RAG chatbots, prompt pipelines, and LLM-powered web apps.",
    description:
      "Go from prompt design to shipping real Generative AI products—embeddings, vector search, Retrieval-Augmented Generation (RAG), tool calling, and evaluation guardrails.",
    skills: ["Prompt Engineering", "RAG Pipelines", "Embeddings", "Vector DBs", "LLM APIs", "AI Agents", "Evaluation"],
    tools: ["Python / TypeScript", "Gemini / OpenAI API", "LangChain", "Chroma / Pinecone", "Next.js / Streamlit"],
    durations: ["15 Days", "1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "Structured Prompt & Summarizer Toolkit", description: "Build a reliable document summarizer with JSON schema outputs and fallback checks.", difficulty: "Starter" },
      { title: "PDF Knowledge Base RAG Chatbot", description: "Chunk documents, store embeddings in a vector DB, and cite answers with zero hallucination prompts.", difficulty: "Core" },
      { title: "Autonomous Multi-Tool AI Study Agent", description: "Deploy a full-stack AI assistant that searches notes, generates quizzes, and tracks progress.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "LLM Fundamentals & Prompt Engineering", topics: ["Tokens, context windows & temperature", "Few-shot & structured JSON outputs", "Safety & prompt injection basics"] },
      { week: "Week 2", title: "Embeddings & RAG Architecture", topics: ["Chunking strategies & semantic search", "Vector database indexing", "Grounding answers with citations"] },
      { week: "Week 3", title: "Function Calling & AI Agents", topics: ["Tool definitions & multi-step loops", "Streaming responses to a web UI", "Memory & session state"] },
      { week: "Week 4", title: "Evaluation, Cost Control & Launch", topics: ["Latency & token optimization", "Quality rubrics & regression tests", "Live capstone deployment"] },
    ],
    liveSessionsCount: 8,
    enrolledCount: 186,
    accentColor: "violet",
    iconName: "Sparkles",
  },
  {
    slug: "blockchain-web3-development",
    title: "Blockchain & Web3 Development",
    shortTitle: "Blockchain",
    category: "Backend & Cloud",
    level: "Intermediate",
    badge: "New",
    summary: "Write Solidity smart contracts, build decentralized apps (dApps), and integrate wallet auth.",
    description:
      "Learn core blockchain mechanics, EVM smart contract engineering, local testnets, Web3 frontend integration, and essential contract security practices.",
    skills: ["Solidity", "Smart Contracts", "Hardhat", "Ethers.js", "Web3 Wallets", "IPFS Basics", "Contract Security"],
    tools: ["Solidity", "Hardhat / Foundry", "MetaMask", "Ethers.js", "Next.js", "OpenZeppelin"],
    durations: ["1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "ERC-20 Token & Voting Smart Contract", description: "Author, test, and deploy a clean Solidity contract on a local Ethereum testnet.", difficulty: "Starter" },
      { title: "Tamper-Proof Certificate Registry dApp", description: "Store credential hashes on-chain and verify authenticity from a React frontend.", difficulty: "Core" },
      { title: "Crowdfunding / Escrow Marketplace dApp", description: "Ship a full decentralized app with milestone releases, events, and wallet integration.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "Blockchain & EVM Essentials", topics: ["Hashing, consensus & transactions", "Gas fees, wallets & testnets", "Solidity syntax & types"] },
      { week: "Week 2", title: "Smart Contracts & Testing", topics: ["Modifiers, events & access control", "Unit testing with Hardhat", "OpenZeppelin standards"] },
      { week: "Week 3", title: "dApp Frontend Integration", topics: ["Connecting MetaMask via Ethers.js", "Reading & signing transactions", "Handling pending/error states"] },
      { week: "Week 4", title: "Security & Testnet Deployment", topics: ["Reentrancy & overflow checklists", "Deploying to Sepolia testnet", "Capstone audit & demo"] },
    ],
    liveSessionsCount: 6,
    enrolledCount: 112,
    accentColor: "amber",
    iconName: "Blocks",
  },
  {
    slug: "cpp-dsa-problem-solving",
    title: "C++ & Data Structures (DSA)",
    shortTitle: "C++ & DSA",
    category: "Backend & Cloud",
    level: "Beginner to Intermediate",
    badge: "Placement Track",
    summary: "Sharpen problem-solving, STL, trees, graphs, dynamic programming & coding interviews.",
    description:
      "A structured placement-ready track combining modern C++ fundamentals, algorithmic complexity analysis, classic data structures, and a portfolio CLI/engine project.",
    skills: ["Modern C++", "STL", "Time & Space Complexity", "Trees & Graphs", "Dynamic Programming", "Recursion", "Interview Prep"],
    tools: ["G++ / Clang", "VS Code", "GitHub", "CMake Basics", "LeetCode-Style Judge"],
    durations: ["15 Days", "1 Month", "2 Months", "3 Months"],
    projects: [
      { title: "Custom LRU Cache & Hash Utility", description: "Implement an O(1) Least Recently Used cache with unit tests and benchmarks.", difficulty: "Starter" },
      { title: "Shortest-Path Route Finder Engine", description: "Apply BFS/Dijkstra algorithms to visualize optimal paths across a weighted graph.", difficulty: "Core" },
      { title: "Mini Search & Autocomplete Index", description: "Build a Trie-based prefix autocomplete and ranked search CLI in modern C++.", difficulty: "Capstone" },
    ],
    syllabus: [
      { week: "Week 1", title: "Modern C++, STL & Arrays", topics: ["Pointers, references & memory basics", "Vectors, maps, sets & sorting", "Two pointers & sliding window"] },
      { week: "Week 2", title: "Linked Lists, Stacks & Trees", topics: ["Recursion & backtracking", "Binary trees, BST & traversals", "Heaps & priority queues"] },
      { week: "Week 3", title: "Graphs & Greedy Algorithms", topics: ["BFS, DFS & topological sort", "Dijkstra & union-find", "Interval & greedy patterns"] },
      { week: "Week 4", title: "Dynamic Programming & Capstone", topics: ["Memoization vs tabulation", "Classic knapsack/LCS/LIS patterns", "Timed mock interview & project review"] },
    ],
    liveSessionsCount: 8,
    enrolledCount: 274,
    accentColor: "cyan",
    iconName: "Cpu",
  },
];

export const INITIAL_LIVE_SESSIONS: LiveSession[] = [
  {
    id: "sess-1",
    title: "Orientation: How to Succeed in Your Niradhi Internship & Git Setup",
    domainSlug: "all",
    domainLabel: "All Domains",
    mentorName: "Niradhi Mentor Team",
    scheduledAt: "Every Saturday, 6:00 PM IST",
    durationMinutes: 60,
    meetLink: "https://meet.google.com/",
    type: "Workshop",
  },
  {
    id: "sess-2",
    title: "Full Stack Architecture: Next.js App Router + Firestore Modeling",
    domainSlug: "full-stack-web-development",
    domainLabel: "Full Stack Web",
    mentorName: "Lead Software Mentor",
    scheduledAt: "Wednesday, 7:30 PM IST",
    durationMinutes: 75,
    meetLink: "https://meet.google.com/",
    type: "Live Class",
  },
  {
    id: "sess-3",
    title: "Weekly Code Review & Doubt Clearing Clinic",
    domainSlug: "all",
    domainLabel: "All Domains",
    mentorName: "Engineering Mentors",
    scheduledAt: "Sunday, 5:00 PM IST",
    durationMinutes: 90,
    meetLink: "https://meet.google.com/",
    type: "Doubt Clearing",
  },
  {
    id: "sess-4",
    title: "Python, Data Science & AI Project Clinic",
    domainSlug: "ai-machine-learning",
    domainLabel: "AI & ML / Data Science",
    mentorName: "Applied AI Mentor",
    scheduledAt: "Friday, 7:00 PM IST",
    durationMinutes: 60,
    meetLink: "https://meet.google.com/",
    type: "Code Review",
  },
];

export const SAMPLE_CERTIFICATES: CertificateRecord[] = [
  {
    id: "NRD-2026-DEMO01",
    studentName: "Aarav Sharma",
    email: "aarav.demo@niradhi.in",
    college: "Sample Institute of Technology",
    domainSlug: "full-stack-web-development",
    domainTitle: "Full Stack Web Development",
    projectTitle: "Full-Stack E-Learning & Booking Portal",
    duration: "2 Months",
    tierName: "Industry Pro",
    startDate: "2026-10-01",
    endDate: "2026-11-30",
    issueDate: "2026-12-05",
    grade: "A+",
    status: "valid",
    issuedBy: "Niradhi (Zybpyt Pvt. Ltd.)",
    createdAt: "2026-12-05T10:00:00.000Z",
  },
  {
    id: "NRD-2026-DEMO02",
    studentName: "Ananya Verma",
    email: "ananya.demo@niradhi.in",
    college: "National College of Engineering",
    domainSlug: "ai-machine-learning",
    domainTitle: "AI & Machine Learning",
    projectTitle: "Resume Screening & NLP Classifier",
    duration: "1 Month",
    tierName: "Career Starter",
    startDate: "2026-11-01",
    endDate: "2026-11-30",
    issueDate: "2026-12-04",
    grade: "A",
    status: "valid",
    issuedBy: "Niradhi (Zybpyt Pvt. Ltd.)",
    createdAt: "2026-12-04T10:00:00.000Z",
  },
];

export const TESTIMONIALS = [
  {
    name: "Rohan Kulkarni",
    college: "B.Tech CSE, Pune",
    domain: "Full Stack Web Development",
    quote:
      "Unlike sites that just email a PDF task, the weekly live code reviews at Niradhi actually helped me deploy my first Next.js + database project and explain it confidently in college viva.",
  },
  {
    name: "Sneha Nair",
    college: "BCA Final Year, Kochi",
    domain: "Python Programming",
    quote:
      "The offer letter and QR-verifiable certificate were accepted smoothly by our college department, and the editable report template saved me days of formatting.",
  },
  {
    name: "Harsh Patel",
    college: "B.E. IT, Ahmedabad",
    domain: "AI & Machine Learning",
    quote:
      "Super approachable mentors on WhatsApp and Discord. Whenever my Scikit-learn pipeline threw errors, I got practical feedback within hours instead of generic links.",
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "How does registration and payment work?",
    answer:
      "Select your internship domain and package (₹499, ₹999, or ₹1999), fill in your details, and pay securely via Cashfree Payments (UPI, cards, netbanking, or wallets) — no account login required. Every payment is double-verified before confirming your seat and unlocking your Offer Letter PDF.",
  },
  {
    question: "How do the Offer Letter and QR-verifiable Certificate work?",
    answer:
      "Once your registration is submitted, you can download your official PDF Offer Letter directly from your Student Dashboard. After completing your project and review, a unique Certificate ID (e.g., NRD-2026-XXXXXX) and scannable QR code are issued, linking straight to our public Verify page.",
  },
  {
    question: "Do I need prior coding experience to join?",
    answer:
      "No prior internship experience is needed. Most of our tracks (Frontend, Python, Data Science, UI/UX, Cybersecurity Basics, QA) are designed for beginners and guide you step-by-step from fundamentals to a working capstone project.",
  },
  {
    question: "What is included in the ₹499, ₹999, and ₹1999 plans?",
    answer:
      "₹499 includes your real-world project, Offer Letter, GitHub guidelines, and QR-verifiable Certificate. ₹999 includes everything in ₹499 plus resume building/review and a 1-on-1 mock interview. ₹1999 includes everything in ₹999 plus video on demand (recorded library), direct industry expert reach, and a signed LOR.",
  },
  {
    question: "What organization runs Niradhi?",
    answer:
      "Niradhi is an initiative of Zybpyt Pvt. Ltd., dedicated to helping college students and early-career developers gain practical project experience and industry-ready skills.",
  },
  {
    question: "Can I submit this internship certificate to my college?",
    answer:
      "Yes! Every certificate carries a unique verification ID and QR code so faculty or recruiters can instantly confirm authenticity online. Our ₹999 and ₹1999 tiers also help prepare your resume, portfolio, and interview readiness.",
  },
];

export function getDomainBySlug(slug: string): InternshipDomain | undefined {
  return INTERNSHIP_DOMAINS.find((d) => d.slug === slug);
}

export const DEMO_TIER: PricingTier = {
  id: "demo",
  name: "Demo Test Order",
  badge: "Test Only",
  tagline: "₹1 live payment gateway verification order (test use only).",
  originalPrice: 1,
  price: 1,
  includesMentorship: false,
  includesLiveClasses: false,
  includesReportKit: false,
  includesLor: false,
  features: [
    "Tests real Cashfree ₹1 checkout end-to-end",
    "Runs full double verification on return",
    "Generates sample receipt & Offer Letter PDF",
  ],
  ctaLabel: "Pay ₹1 Demo",
};

export function getTierById(id: string): PricingTier {
  if (id === "demo") return DEMO_TIER;
  return PRICING_TIERS.find((t) => t.id === id) ?? PRICING_TIERS[1];
}

export function computeEndDate(startDateIso: string, duration: string): string {
  const d = new Date(startDateIso);
  if (Number.isNaN(d.getTime())) return startDateIso;
  if (duration === "15 Days") d.setDate(d.getDate() + 15);
  else if (duration === "1 Month") d.setMonth(d.getMonth() + 1);
  else if (duration === "2 Months") d.setMonth(d.getMonth() + 2);
  else if (duration === "3 Months") d.setMonth(d.getMonth() + 3);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}

export function generateCertificateId(): string {
  const year = new Date().getFullYear();
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `NRD-${year}-${suffix}`;
}

export function generateOfferLetterId(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(100000 + Math.random() * 900000);
  return `NRD-OL-${year}-${num}`;
}

export function formatReadableDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
