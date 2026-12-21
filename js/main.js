"use strict";
let _emailJsLoadPromise = null;
function ensureEmailJsLoaded() {
  if (window.emailjs) return Promise.resolve(window.emailjs);
  if (_emailJsLoadPromise) return _emailJsLoadPromise;
  _emailJsLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
    script.async = true;
    script.onload = () => (window.emailjs ? resolve(window.emailjs) : reject(new Error("EmailJS unavailable")));
    script.onerror = () => reject(new Error("Failed to load EmailJS"));
    document.head.appendChild(script);
  });
  return _emailJsLoadPromise;
}

function initPreloader() {
  const e = document.getElementById("preloader");
  if (!e) return;
  const t = e.querySelector(".preloader-bar span"),
    n = e.querySelector(".preloader-percent");
  let dismissed = false;

  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    if (t) t.style.width = "100%";
    if (n) n.textContent = "100%";
    e.classList.add("hidden");
    document.body.style.overflow = "";
    setTimeout(() => {
      if (e) e.style.display = "none";
    }, 220);
  }

  // Dismiss immediately on first animation frame so LCP/FCP are never delayed
  requestAnimationFrame(dismiss);
  setTimeout(dismiss, 180);
}
function initNavbar() {
  const e = document.getElementById("navbar");
  if (!e) return;
  let ticking = false;
  const t = () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 50) {
          e.classList.add("scrolled");
        } else {
          e.classList.remove("scrolled");
        }
        ticking = false;
      });
      ticking = true;
    }
  };
  window.addEventListener("scroll", t, { passive: true });
  t();
}
function initHamburger() {
  const hamburger = document.getElementById("hamburger"),
    navLinks = document.getElementById("nav-links"),
    navbar = document.getElementById("navbar");
  if (!hamburger || !navLinks) return;

  const setMenu = (open) => {
    navLinks.classList.toggle("open", open);
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
    if (navbar) {
      navbar.classList.toggle("menu-open", open);
    }
    document.body.style.overflow = open ? "hidden" : "";
  };

  hamburger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = !navLinks.classList.contains("open");
    setMenu(isOpen);
  });

  navLinks.querySelectorAll(".nav-link, .mobile-cta-btn").forEach((link) => {
    link.addEventListener("click", () => {
      setMenu(false);
    });
  });

  document.addEventListener("click", (e) => {
    if (
      navLinks.classList.contains("open") &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks.classList.contains("open")) {
      setMenu(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 992 && navLinks.classList.contains("open")) {
      setMenu(false);
    }
  }, { passive: true });
}
function initParticles() {
  const e = document.getElementById("particles");
  if (!e || window.innerWidth < 768) return;
  const count = 12;
  for (let t = 0; t < count; t++) {
    const t = document.createElement("div");
    t.classList.add("particle");
    const n = 100 * Math.random(),
      o = 2.5 * Math.random() + 1,
      r = 15 * Math.random(),
      i = 12 * Math.random() + 8,
      s = 150 * (Math.random() - 0.5) + "px";
    ((t.style.cssText = `\n      left: ${n}%;\n      width: ${o}px;\n      height: ${o}px;\n      animation-duration: ${i}s;\n      animation-delay: ${r}s;\n      --drift: ${s};\n    `),
      e.appendChild(t));
  }
}
function initAOS() {
  const e = document.querySelectorAll("[data-aos]");
  if (!e.length) return;
  // On mobile viewports, reveal immediately with zero observer/timer overhead
  if (window.innerWidth <= 768) {
    e.forEach((el) => el.classList.add("aos-animate"));
    return;
  }
  const t = new IntersectionObserver(
    (e) => {
      e.forEach((e) => {
        if (e.isIntersecting) {
          const n = e.target,
            o = parseInt(n.dataset.delay || "0", 10);
          (setTimeout(() => {
            n.classList.add("aos-animate");
          }, o),
            t.unobserve(n));
        }
      });
    },
    { threshold: 0.12 },
  );
  e.forEach((e) => t.observe(e));
}
function initCounters() {
  const e = document.querySelectorAll(".stat-number[data-target]");
  if (!e.length) return;
  const t = new IntersectionObserver(
    (e) => {
      e.forEach((e) => {
        e.isIntersecting &&
          (((e) => {
            const t = parseInt(e.dataset.target, 10),
              n = performance.now(),
              o = (r) => {
                const i = r - n,
                  s = Math.min(i / 2e3, 1),
                  a = 1 - (1 - s) * (1 - s);
                ((e.textContent = Math.round(a * t)),
                  s < 1 && requestAnimationFrame(o));
              };
            requestAnimationFrame(o);
          })(e.target),
          t.unobserve(e.target));
      });
    },
    { threshold: 0.5 },
  );
  e.forEach((e) => t.observe(e));
}
function initTestimonialsSlider() {
  const e = document.getElementById("testimonials-track"),
    t = document.getElementById("testimonial-dots"),
    n = document.getElementById("prev-btn"),
    o = document.getElementById("next-btn");
  if (!e) return;
  const r = e.querySelectorAll(".testimonial-card"),
    i = r.length;
  let s = 0,
    a = null;
  r.forEach((e, n) => {
    const o = document.createElement("button");
    (o.classList.add("dot"),
      o.setAttribute("aria-label", `Go to testimonial ${n + 1}`),
      0 === n && o.classList.add("active"),
      o.addEventListener("click", () => c(n)),
      t.appendChild(o));
  });
  const l = t.querySelectorAll(".dot"),
    c = (t) => {
      ((s = (t + i) % i),
        (e.style.transform = `translateX(-${100 * s}%)`),
        l.forEach((e, t) => e.classList.toggle("active", t === s)),
        d());
    },
    d = () => {
      (clearInterval(a), (a = setInterval(() => c(s + 1), 5e3)));
    };
  (n && n.addEventListener("click", () => c(s - 1)),
    o && o.addEventListener("click", () => c(s + 1)));
  let m = 0;
  (e.addEventListener(
    "touchstart",
    (e) => {
      m = e.changedTouches[0].clientX;
    },
    { passive: !0 },
  ),
    e.addEventListener(
      "touchend",
      (e) => {
        const t = m - e.changedTouches[0].clientX;
        Math.abs(t) > 50 && c(t > 0 ? s + 1 : s - 1);
      },
      { passive: !0 },
    ),
    d());
}
function initPortfolioFilter() {
  const e = document.querySelectorAll(".filter-btn"),
    t = document.querySelectorAll(".portfolio-card");
  e.length &&
    e.forEach((n) => {
      n.addEventListener("click", () => {
        (e.forEach((e) => e.classList.remove("active")),
          n.classList.add("active"));
        const o = n.dataset.filter;
        t.forEach((e) => {
          "all" === o || e.dataset.category === o
            ? ((e.style.display = ""),
              setTimeout(() => {
                ((e.style.opacity = "1"), (e.style.transform = "scale(1)"));
              }, 10))
            : ((e.style.opacity = "0"),
              (e.style.transform = "scale(0.95)"),
              setTimeout(() => {
                e.style.display = "none";
              }, 300));
        });
      });
    });
}
function initContactForm() {
  const e = document.getElementById("contact-form"),
    t = document.getElementById("form-success");
  if (!e) return;

  // EmailJS Configuration - Update these credentials when deploying to production
  const EMAILJS_CONFIG = {
    PUBLIC_KEY: "V9_bPIzvKq3ziSfMq",
    SERVICE_ID: "service_9z6t9vj",
    TEMPLATE_ID: "template_q4b2wh5"
  };

  const n = (e, t) => {
      const n = document.getElementById(`${e}-error`),
        o = document.getElementById(e);
      (n && (n.textContent = t), o && (o.style.borderColor = "#ff4d4d"));
    },
    o = (e) => {
      const t = document.getElementById(`${e}-error`),
        n = document.getElementById(e);
      (t && (t.textContent = ""), n && (n.style.borderColor = ""));
    };
  ["name", "email", "message"].forEach((e) => {
    const t = document.getElementById(e);
    if (t) {
      t.addEventListener("input", () => o(e));
      t.addEventListener("focus", () => { ensureEmailJsLoaded().catch(() => {}); }, { once: true });
    }
  });
  e.addEventListener("submit", (r) => {
    r.preventDefault();
    let i = !0;
    const s = e.querySelector("#name"),
      a = e.querySelector("#email"),
      l = e.querySelector("#message");
    if (
      (!s.value.trim() || s.value.trim().length < 2
        ? (n("name", "Please enter your full name (at least 2 characters)."),
          (i = !1))
        : o("name"),
      a.value.trim() &&
      ((e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e))(a.value.trim())
        ? o("email")
        : (n("email", "Please enter a valid email address."), (i = !1)),
      !l.value.trim() || l.value.trim().length < 20
        ? (n(
            "message",
            "Please describe your project (at least 20 characters).",
          ),
          (i = !1))
        : o("message"),
      !i)
    )
      return;
    const c = e.querySelector('[type="submit"]');
    c.disabled = true;
    c.querySelector("span").textContent = "Sending...";
    const d = e.querySelector("#phone"),
      m = e.querySelector("#service"),
      u = e.querySelector("#budget");
    ensureEmailJsLoaded()
      .then((sdk) => {
        sdk.init(EMAILJS_CONFIG.PUBLIC_KEY);
        return sdk.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, {
          from_name: s.value.trim(),
          from_email: a.value.trim(),
          phone: d ? d.value.trim() : "Not provided",
          service: m ? m.value : "Not specified",
          budget: u ? u.value : "Not specified",
          message: l.value.trim(),
        });
      })
      .then(() => {
        (e.reset(),
          (c.disabled = !1),
          (c.querySelector("span").textContent = "Send Project Inquiry"),
          t &&
            ((t.style.display = "flex"),
            setTimeout(() => {
              t.style.display = "none";
            }, 5e3)));
      })
      .catch((err) => {
        (console.error("EmailJS error:", err),
          (c.disabled = !1),
          (c.querySelector("span").textContent = "Send Project Inquiry"),
          alert(
            "Sorry, something went wrong. Please email us directly at axentrat@gmail.com",
          ));
      });
  });
}
function initNewsletterForm() {
  const e = document.getElementById("newsletter-form"),
    t = document.getElementById("newsletter-success");
  e &&
    e.addEventListener("submit", (n) => {
      n.preventDefault();
      const o = e.querySelector('input[type="email"]'),
        r = o ? o.value.trim() : "";
      if (!r || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r))
        return ((o.style.border = "1px solid #ff4d4d"), void o.focus());
      ((o.style.border = ""),
        (e.style.display = "none"),
        t && (t.style.display = "block"));
    });
}
function initTemplateLightbox() {
  const e = document.getElementById("template-lightbox"),
    t = document.getElementById("lightbox-img"),
    n = document.getElementById("lightbox-title"),
    o = document.getElementById("lightbox-close"),
    cta = document.getElementById("lightbox-cta");
  function r() {
    e.classList.remove("active");
    document.body.style.overflow = "";
  }
  if (!e) return;
  document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
    trigger.addEventListener("click", (evt) => {
      evt.preventDefault();
      const imgSrc = trigger.getAttribute("data-lightbox");
      const title = trigger.getAttribute("data-title") || "Template Preview";
      if (t) {
        t.src = imgSrc;
        t.alt = title;
      }
      if (n) {
        n.textContent = title;
      }
      if (cta) {
        cta.href = `https://wa.me/94771757556?text=Hi%20Axentra%20Tech%20Software%20Solution%2C%20I%20am%20interested%20in%20the%20${encodeURIComponent(title)}%20website%20template.`;
        cta.target = "_blank";
        cta.rel = "noopener noreferrer";
        cta.innerHTML = `<i class="fab fa-whatsapp"></i> Get This Website <i class="fas fa-arrow-right"></i>`;
      }
      e.classList.add("active");
      document.body.style.overflow = "hidden";
    });
  });
  o && o.addEventListener("click", r);
  e.addEventListener("click", (t) => {
    if (t.target === e) r();
  });
  document.addEventListener("keydown", (evt) => {
    if ("Escape" === evt.key && e.classList.contains("active")) r();
  });
}
function initBackToTop() {
  const e = document.getElementById("back-to-top");
  if (!e) return;
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          e.classList.toggle("visible", window.scrollY > 400);
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true },
  );
  e.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
function initMobileStickyBar() {
  const bar = document.getElementById("mobileStickyCtaBar");
  if (!bar) return;

  const hero = document.getElementById("home");
  const getThreshold = () => {
    return hero ? Math.max(hero.offsetHeight - 180, 280) : 300;
  };

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const threshold = getThreshold();
          bar.classList.toggle("visible", window.scrollY > threshold);
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
}
function initFooterYear() {
  const e = document.getElementById("footer-year");
  e && (e.textContent = new Date().getFullYear());
}
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      if (this.classList.contains("open-quote-modal")) return;
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetElem = document.querySelector(targetId);
      if (!targetElem) return;

      e.preventDefault();

      const hamburger = document.getElementById("hamburger");
      const navLinks = document.getElementById("nav-links");
      const wasOpen = navLinks && navLinks.classList.contains("open");

      if (wasOpen) {
        navLinks.classList.remove("open");
        if (hamburger) {
          hamburger.classList.remove("open");
          hamburger.setAttribute("aria-expanded", "false");
        }
        document.body.classList.remove("nav-open");
        const navbarElem = document.getElementById("navbar");
        if (navbarElem) {
          navbarElem.classList.remove("menu-open");
        }
        document.body.style.overflow = "";
      }

      const delay = wasOpen ? 50 : 0;
      setTimeout(() => {
        const navbar = document.getElementById("navbar");
        const navHeight = navbar ? navbar.offsetHeight : 70;
        const targetTop = targetElem.getBoundingClientRect().top + window.pageYOffset - (navHeight + 12);
        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: "smooth"
        });
      }, delay);
    });
  });
}
function initActiveNavOnScroll() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-25% 0px -55% 0px" }
  );

  sections.forEach((sec) => observer.observe(sec));
}
const CASE_STUDIES_DATA = {
  apexlendcore: {
    tag: "Fintech & Core Banking • 100% Full Code Sale",
    status: '<i class="fas fa-code"></i> 100% Full Source Code Sale • CBSL Compliant',
    title: "Apex LendCore – Next-Generation Core Banking & Loan Management System",
    subtitle: "Complete Uncompiled Source Code Ownership • C# .NET 8, React, PostgreSQL & Double-Entry GL",
    liveUrl: "",
    metrics: [
      { num: "100%", label: "Source Code Sale" },
      { num: "CBSL", label: "Compliant Core" },
      { num: "< 5 Mins", label: "Loan Origination" },
      { num: "0", label: "Vendor Royalties" }
    ],
    challenge: "Commercial Banks, NBFIs, and Microfinance institutions struggle with manual credit scoring, expensive recurring per-user SaaS license fees, lack of core banking source code ownership, CBSL compliance overhead, and risky spreadsheet legacy migrations.",
    challengeList: [
      "Expensive SaaS licensing and vendor lock-in preventing financial institutions from owning and customizing their core banking IP.",
      "Manual loan origination and DSCR credit decisioning leading to weeks of approval bottlenecks.",
      "High compliance overhead meeting CBSL regulatory guidelines, Microfinance Act laws, and automated CRIB reporting.",
      "Complex, high-risk data migration when transitioning from legacy Excel sheets to an enterprise core banking ledger."
    ],
    solution: "Constructed an enterprise-grade Core Banking platform in C# / .NET 8 (ASP.NET Core Web API) using Clean Architecture and CQRS (MediatR + Dapper) with MS SQL Server / PostgreSQL. We sell the 100% Complete Source Code with full commercial IP transfer, multi-tier maker-checker approval matrices (Four-Eyes Principle), automated Sri Lankan NIC validation, CRIB batch generation, and ClosedXML automated migration engine.",
    solutionList: [
      "100% Full Uncompiled Source Code Package provided: C# / .NET 8 Clean Architecture backend, React frontend, database schemas, and deployment scripts.",
      "High-performance C# / .NET 8 Web API backend with Clean Architecture, Domain-Driven Design (DDD), and CQRS MediatR pipeline.",
      "Flexible interest calculation engine (Flat Rate, Reducing Balance EMI, Compound, Bullet) with loan restructuring and write-off recovery.",
      "Integrated Sri Lankan NIC validation (Old 9V/9X and New 12-digit), PEP/Sanctions screening, and automated CRIB reporting.",
      "Real-time double-entry General Ledger with automated trial balance snapshots, daily interest accruals, and petty cash logs.",
      "ClosedXML in-memory stream staging pipeline to validate, audit, and migrate legacy Excel/CSV loan portfolios in minutes."
    ],
    impact: "Delivers complete source code and operational independence, eliminating recurring software royalties, accelerating loan disbursements, and guaranteeing audit-proof regulatory compliance.",
    impactList: [
      "Complete Intellectual Property (IP) ownership with zero recurring per-user or annual SaaS license fees.",
      "100% regulatory compliance with CBSL standards, Microfinance Act, and IFRS 9 ECL provisioning.",
      "Loan decisioning and disbursement turnaround reduced from days to under 5 minutes.",
      "Zero double-entry accounting discrepancies with automated real-time general ledger sync.",
      "Total deployment freedom: Host on private bare-metal servers or cloud (AWS, Azure, GCP) with zero vendor lock-in."
    ],
    tech: [".NET 8", "C#", "ASP.NET Core", "Clean Architecture / CQRS", "MS SQL Server", "PostgreSQL", "MediatR", "Dapper", "EF Core 8", "ClosedXML", "Docker", "React / Next.js"]
  },
  apexlendmobile: {
    tag: "Fintech & Mobile Banking",
    status: '<i class="fas fa-mobile-screen"></i> Offline-First • Biometric & GPS Field Banking',
    title: "Apex LendMobile – Offline-First Field Banking & Doorstep Lending App",
    subtitle: "Biometric & GPS Geo-Fenced Mobile Suite for Rural Microfinance, Kendra Meetings & Thermal Printing",
    liveUrl: "",
    metrics: [
      { num: "100%", label: "Offline-First Sync" },
      { num: "GPS", label: "Geo-Fenced Audits" },
      { num: "0", label: "Ghost Collections" },
      { num: "ESC/POS", label: "Thermal Printing" }
    ],
    challenge: "Field officers and recovery agents conducting Kendra center meetings in remote rural areas faced zero cellular reception, paper collection sheets, till reconciliation discrepancies, and lack of physical payment receipts for borrowers.",
    challengeList: [
      "Zero cellular reception in rural villages preventing real-time access to active loan schedules.",
      "Paper-based center collection sheets resulting in end-of-day till imbalances and delayed branch ledger updates.",
      "Lack of instant physical payment proof for rural borrowers leading to disputes and fraud.",
      "No geolocation verification to audit whether field officers actually visited customer doorsteps."
    ],
    solution: "Engineered Apex LendMobile — an offline-first mobile banking application with encrypted on-device SQLite storage, HMAC packet validation, Bluetooth ESC/POS thermal printing, on-glass signature capture, and GPS geo-fenced meeting verification syncing seamlessly with the Apex LendCore backend.",
    solutionList: [
      "100% Offline-First architecture with local encrypted SQLite DB and automated SyncOutbox pipeline to the .NET 8 core backend.",
      "GPS Geo-fencing & timestamp verification for Kendra center meetings, doorstep collections, and follow-up visit logs.",
      "Instant Bluetooth ESC/POS portable thermal printer pairing for physical branded receipts and automated SMS notifications.",
      "Digital KYC document capture (NIC camera scanner, on-glass signature) and daily denomination cash count till reconciliation.",
      "Hardware device binding (X-Device-UUID) with remote wipe capability for lost or stolen field officer devices."
    ],
    impact: "Brings modern core banking directly to rural doorsteps while completely eliminating cash collection fraud and administrative delays.",
    impactList: [
      "100% field operational continuity in zero-reception rural areas with automated zero-packet-loss sync.",
      "Completely eliminated ghost collections with GPS-verified Kendra center roll-calls and instant thermal receipts.",
      "Automated end-of-day field till balancing with zero branch ledger discrepancies.",
      "Cross-platform support across Android and iOS with hardware-enforced encryption."
    ],
    tech: ["Flutter", "Dart", "Android / iOS", "SQLite (Encrypted)", "HMAC SHA-256", "Bluetooth ESC/POS", "GPS Geolocation", ".NET 8 Sync Gateway", "REST APIs"]
  },
  ayu: {
    tag: "Healthcare SaaS",
    status: '<i class="fas fa-link"></i> Live in Production',
    title: "Ayu Health Suite: Cloud Clinic & EMR Platform",
    subtitle: "Multi-tenant Electronic Medical Records, Billing & Pharmacy Management Suite",
    liveUrl: "https://ayuhealthsuite.online/",
    metrics: [
      { num: "70%", label: "Faster Check-In" },
      { num: "99.8%", label: "Rx Accuracy" },
      { num: "10k+", label: "WhatsApp Alerts" },
      { num: "0", label: "Billing Mismatches" }
    ],
    challenge: "Paper-based clinics and multi-doctor practices faced long queue delays, misplaced physical files, prescription mistakes, and stock mismatches in their pharmacies.",
    challengeList: [
      "Average patient registration and triage wait times exceeded 45 minutes per visit.",
      "Lack of live pharmacy stock tracking led to shortages of essential medicines.",
      "Manual appointment reminders led to high no-show rates (up to 32%).",
      "Disconnected billing tools caused missed consultations and revenue loss."
    ],
    solution: "Axentra Tech Software Solution built a multi-tenant cloud EMR portal with role-based access control, live queue scheduling, barcode pharmacy batch tracking, and WhatsApp Business API notifications.",
    solutionList: [
      "Built on a React + Vite frontend with a PostgreSQL backend powered by Supabase and Row-Level Security (RLS).",
      "Digital prescription templates with dosage checks to prevent prescription errors.",
      "Integrated WhatsApp notifications sending appointment reminders and digital receipts directly to patients.",
      "Live FIFO inventory tracking with automatic low-stock supplier alerts."
    ],
    impact: "Ayu Health Suite streamlined clinic operations and cut administrative work across departments.",
    impactList: [
      "Patient check-in time reduced by 70% (from 45 mins to under 12 mins).",
      "Zero billing and inventory discrepancies across 5 departments.",
      "Patient appointment no-show rates dropped from 32% to under 6% via automated WhatsApp reminders.",
      "Over 10,000 automated patient alerts delivered in production."
    ],
    tech: ["React", "TypeScript", "Vite", "Node.js", "Express", "Supabase (PostgreSQL)", "WhatsApp Business API", "TailwindCSS"]
  },
  worktera: {
    tag: "Enterprise HRMS",
    status: '<i class="fas fa-mobile-alt"></i> Web + Mobile App',
    title: "Worktera – Enterprise HRMS & Automated Payroll",
    subtitle: "End-to-End Workforce Management, Biometric Gateway & Mobile Self-Service",
    liveUrl: "",
    metrics: [
      { num: "85%", label: "Faster Payroll" },
      { num: "500+", label: "Active Profiles" },
      { num: "98%", label: "App Adoption" },
      { num: "100%", label: "Tax Compliance" }
    ],
    challenge: "Enterprises and educational institutes with hundreds of staff spent over 5 days every month reconciling CSV attendance dumps from physical fingerprint scanners, calculating complex multi-tier overtime, and sorting paper leave request slips.",
    challengeList: [
      "Biometric fingerprint logs had to be manually extracted via USB and manipulated in spreadsheets.",
      "Complex overtime formulas and tax bracket deductions caused frequent calculation errors.",
      "Paper-based leave approval chains resulted in lost requests and delayed staffing decisions.",
      "Employees lacked visibility into remaining leave balances and historical pay slips."
    ],
    solution: "Engineered a centralized Clean Architecture web suite in ASP.NET Core paired with a cross-platform Flutter mobile app, featuring automated hardware biometric sync, dynamic formula rule engine, and hierarchical approval workflows.",
    solutionList: [
      "Built with ASP.NET Core Web API, MS SQL Server, and an Angular admin portal for microsecond query response.",
      "Automated edge biometric gateway syncing punch logs via TCP/IP directly to cloud databases in real time.",
      "Flutter mobile companion app empowering employees to request leaves, view payslips, and check shifts.",
      "Automated multi-tier payroll engine with one-click bank CSV batch transfers."
    ],
    impact: "Drastically accelerated human resource operations and completely eliminated paper-based administrative friction.",
    impactList: [
      "Monthly payroll processing cycle slashed by 85% (from 5 business days to 45 minutes).",
      "Eliminated attendance tampering and buddy-punching with verified biometric gateway verification.",
      "98% staff adoption on the Flutter mobile app within 3 weeks of release.",
      "100% audit-proof leave and payroll compliance records."
    ],
    tech: ["Angular", "TypeScript", "ASP.NET Core", "C#", "MS SQL Server", "Flutter", "Docker", "JWT Auth"]
  },
  omnidesk: {
    tag: "ITSM & Helpdesk",
    status: '<i class="fas fa-layer-group"></i> Priority Enterprise Build',
    title: "OmniDesk – Reactive IT Support & SLA Orchestration Hub",
    subtitle: "Multi-tier Ticket Lifecycle Management, Real-time WebSockets & SLA Automation",
    liveUrl: "",
    metrics: [
      { num: "60%", label: "Faster Resolution" },
      { num: "99.4%", label: "SLA Compliance" },
      { num: "40%", label: "Auto-Routing" },
      { num: "3x", label: "Agent Output" }
    ],
    challenge: "High-growth organizations were losing track of internal IT requests and external client support issues due to scattered email inboxes, untracked Slack messages, and zero visibility into contract SLA deadlines.",
    challengeList: [
      "Critical server and application outage tickets sat unassigned for hours in shared mailboxes.",
      "Contractual SLA response times were breached with no alert system for managers.",
      "Support engineers lacked centralized history for recurring client system bugs.",
      "No analytical visibility into ticket volume trends, agent workloads, or customer satisfaction."
    ],
    solution: "Constructed a reactive multi-tier helpdesk with WebSocket event dispatching, intelligent category routing algorithms, deadline escalation triggers, and a transparent client portal.",
    solutionList: [
      "Built on React + TypeScript with ASP.NET Core and SignalR WebSockets for zero-refresh real-time updates.",
      "Automated email-to-ticket ingestion microservice with natural language category detection.",
      "Configurable SLA countdown timers with tiered escalation notifications via email and web push.",
      "Interactive customer-facing tracking portal for live ticket status and satisfaction ratings."
    ],
    impact: "Established a structured, measurable support pipeline that turned customer service into a competitive advantage.",
    impactList: [
      "Average ticket turnaround time dropped by 60% across all severity tiers.",
      "Achieved 99.4% SLA adherence with zero unassigned priority incidents.",
      "Tripled support agent throughput with automated categorization and canned macro responses.",
      "Managerial oversight improved with live real-time KPI reporting dashboards."
    ],
    tech: ["React", "TypeScript", "ASP.NET Core", "SignalR (WebSockets)", "MS SQL Server", "Chart.js", "Redis"]
  }
};

function initCaseStudyModal() {
  const modal = document.getElementById("case-study-modal");
  const closeBtn = document.getElementById("case-modal-close");
  if (!modal) return;

  function closeModal() {
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const caseKey = btn.dataset.openCase;
      const data = CASE_STUDIES_DATA[caseKey];
      if (!data) return;

      document.getElementById("modal-tag").textContent = data.tag;
      document.getElementById("modal-status").innerHTML = data.status;
      document.getElementById("modal-title").textContent = data.title;
      document.getElementById("modal-subtitle").textContent = data.subtitle;

      // Render metrics
      const metricsContainer = document.getElementById("modal-metrics");
      metricsContainer.innerHTML = data.metrics
        .map(
          (m) =>
            `<div class="modal-metric-card"><span class="num">${m.num}</span><span class="label">${m.label}</span></div>`
        )
        .join("");

      // Render challenges
      document.getElementById("modal-challenge").textContent = data.challenge;
      document.getElementById("modal-challenge-list").innerHTML = data.challengeList
        .map((c) => `<li>${c}</li>`)
        .join("");

      // Render solutions
      document.getElementById("modal-solution").textContent = data.solution;
      document.getElementById("modal-solution-list").innerHTML = data.solutionList
        .map((s) => `<li>${s}</li>`)
        .join("");

      // Render impacts
      document.getElementById("modal-impact").textContent = data.impact;
      document.getElementById("modal-impact-list").innerHTML = data.impactList
        .map((i) => `<li>${i}</li>`)
        .join("");

      // Render tech
      document.getElementById("modal-tech").innerHTML = data.tech
        .map((t) => `<span>${t}</span>`)
        .join("");

      // Live link
      const liveBtn = document.getElementById("modal-live-btn");
      if (data.liveUrl) {
        liveBtn.href = data.liveUrl;
        liveBtn.style.display = "inline-flex";
      } else {
        liveBtn.style.display = "none";
      }

      modal.classList.add("active");
      document.body.style.overflow = "hidden";
    });
  });

  closeBtn && closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });
}

function initQuickQuoteModal() {
  const modal = document.getElementById("quick-quote-modal");
  const form = document.getElementById("quick-quote-form");
  const closeBtn = document.getElementById("quote-modal-close");
  const whatsappBtn = document.getElementById("quote-whatsapp-btn");
  const successBox = document.getElementById("quote-modal-success");
  if (!modal || !form) return;

  function openModal(defaultService) {
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
    if (defaultService) {
      const select = form.querySelector("#quote-service");
      if (select) {
        for (let i = 0; i < select.options.length; i++) {
          if (select.options[i].value.toLowerCase().includes(defaultService.toLowerCase())) {
            select.selectedIndex = i;
            break;
          }
        }
      }
    }
    setTimeout(() => {
      const nameInput = form.querySelector("#quote-name");
      if (nameInput) nameInput.focus();
    }, 200);
  }

  function closeModal() {
    modal.classList.remove("active");
    document.body.style.overflow = "";
  }

  window.openQuoteModal = openModal;
  window.closeQuoteModal = closeModal;

  // Wire trigger buttons
  document.querySelectorAll(".open-quote-modal").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const service = btn.getAttribute("data-service") || "";
      openModal(service);
    });
  });

  // Close handlers
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });

  // Form input clear errors
  ["quote-name", "quote-contact", "quote-details"].forEach((id) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener("input", () => {
        const err = document.getElementById(`${id}-error`);
        if (err) err.textContent = "";
        input.style.borderColor = "";
      });
    }
  });

  // Direct WhatsApp Button click
  if (whatsappBtn) {
    whatsappBtn.addEventListener("click", () => {
      const name = form.querySelector("#quote-name")?.value.trim() || "Prospective Client";
      const service = form.querySelector("#quote-service")?.value || "Custom Software";
      const details = form.querySelector("#quote-details")?.value.trim() || "";
      const text = encodeURIComponent(
        `Hi Axentra Tech Software Solution,\n\nI would like to request a quote:\n• Name: ${name}\n• Service: ${service}\n• Project Details: ${details || "Interested in learning more."}`
      );
      window.open(`https://wa.me/94771757556?text=${text}`, "_blank");
    });
  }

  // Form submission via EmailJS
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = form.querySelector("#quote-name");
    const contactInput = form.querySelector("#quote-contact");
    const serviceInput = form.querySelector("#quote-service");
    const detailsInput = form.querySelector("#quote-details");
    const submitBtn = document.getElementById("quote-submit-btn");

    let isValid = true;
    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      document.getElementById("quote-name-error").textContent = "Please enter your name.";
      nameInput.style.borderColor = "#ff4d6d";
      isValid = false;
    }
    if (!contactInput.value.trim() || contactInput.value.trim().length < 5) {
      document.getElementById("quote-contact-error").textContent = "Please provide a valid WhatsApp number or email.";
      contactInput.style.borderColor = "#ff4d6d";
      isValid = false;
    }
    if (!detailsInput.value.trim() || detailsInput.value.trim().length < 10) {
      document.getElementById("quote-details-error").textContent = "Please provide brief project details (at least 10 chars).";
      detailsInput.style.borderColor = "#ff4d6d";
      isValid = false;
    }
    if (!isValid) return;

    submitBtn.disabled = true;
    const btnSpan = submitBtn.querySelector("span");
    const originalText = btnSpan.textContent;
    btnSpan.textContent = "Sending...";

    const EMAILJS_CONFIG = {
      PUBLIC_KEY: "V9_bPIzvKq3ziSfMq",
      SERVICE_ID: "service_9z6t9vj",
      TEMPLATE_ID: "template_q4b2wh5"
    };

    ensureEmailJsLoaded()
      .then((sdk) => {
        sdk.init(EMAILJS_CONFIG.PUBLIC_KEY);
        return sdk.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, {
          from_name: nameInput.value.trim(),
          from_email: contactInput.value.trim(),
          phone: contactInput.value.trim(),
          service: serviceInput ? serviceInput.value : "General",
          budget: "Quick Quote Request",
          message: detailsInput.value.trim(),
        });
      })
      .then(() => {
        form.reset();
        submitBtn.disabled = false;
        btnSpan.textContent = originalText;
        if (successBox) {
          successBox.style.display = "flex";
          setTimeout(() => {
            successBox.style.display = "none";
            closeModal();
          }, 3000);
        }
      })
      .catch(() => {
        // Fallback gracefully to WhatsApp if EmailJS is unavailable
        submitBtn.disabled = false;
        btnSpan.textContent = originalText;
        if (whatsappBtn) whatsappBtn.click();
      });
  });
}

/* ====================================================================
   AXENTRA BUSINESS ASSISTANT (CONVERSATIONAL KNOWLEDGE & GUIDED QUOTES)
   ==================================================================== */
const AXENTRA_BUSINESS = {
  name: "Axentra Tech Software Solution",
  founded: "2024",
  phoneDisplay: "077 175 7556",
  phoneHref: "tel:+94771757556",
  whatsappBase: "https://wa.me/94771757556",
  email: "axentrat@gmail.com",
  office: "Pannipitiya, Colombo, Sri Lanka",
  languages: "English & Sinhala",
  hours: {
    weekdays: "Monday to Friday: 9:00 AM to 6:00 PM",
    saturday: "Saturday: 10:00 AM to 2:00 PM",
    sunday: "Sunday: Closed (WhatsApp & Assistant available 24/7)"
  }
};

function getSriLankaOfficeStatus() {
  try {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const slDate = new Date(utcMs + 5.5 * 3600000);
    const day = slDate.getDay(); // 0 Sun .. 6 Sat
    const minutes = slDate.getHours() * 60 + slDate.getMinutes();

    if (day >= 1 && day <= 5 && minutes >= 9 * 60 && minutes < 18 * 60) {
      return { isOpen: true, label: "Office Open Now (Mon to Fri, 9 AM to 6 PM)" };
    }
    if (day === 6 && minutes >= 10 * 60 && minutes < 14 * 60) {
      return { isOpen: true, label: "Office Open Now (Sat, 10 AM to 2 PM)" };
    }
    return { isOpen: false, label: "Currently Outside Office Hours (WhatsApp 24/7)" };
  } catch (e) {
    return { isOpen: true, label: "Mon to Fri 9 AM to 6 PM | Sat 10 AM to 2 PM" };
  }
}

function escapeAssistantHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildWaLink(message) {
  return `${AXENTRA_BUSINESS.whatsappBase}?text=${encodeURIComponent(message)}`;
}

const ASSISTANT_TOPICS = {
  offer: {
    keywords: [
      "50%", "50 off", "offer", "promo", "promotion", "discount", "deal", "christmas", "xmas",
      "season", "starter website", "business website package", "commercial website",
      "portfolio website", "free hosting", "free domain", "package"
    ],
    build: () => ({
      html: `
        Great news! We are currently running our <strong>This Christmas Season 50% OFF</strong> promotion.
        <div class="assistant-info-card assistant-info-card--offer">
          <div class="assistant-card-head">
            <span class="assistant-card-title">This Christmas Season: 50% OFF</span>
            <span class="assistant-card-badge">50% OFF</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-tag"></i><span><strong>Eligible Websites:</strong> Business, Commercial &amp; Portfolio Websites</span></li>
            <li><i class="fas fa-circle-check"></i><span><strong>Free Web Hosting:</strong> 1-Year Cloud SSD included</span></li>
            <li><i class="fas fa-circle-check"></i><span><strong>Free Domain Name:</strong> .com / .lk / Custom domain</span></li>
            <li><i class="fas fa-circle-check"></i><span><strong>Modern UI/UX Design:</strong> Mobile-responsive &amp; custom branded</span></li>
            <li><i class="fas fa-circle-check"></i><span><strong>Basic SEO Setup:</strong> Google indexing ready</span></li>
          </ul>
        </div>
        Would you like to claim this Christmas offer on WhatsApp or see our ready-to-launch templates?
      `,
      ctas: [
        {
          text: "Claim 50% OFF on WhatsApp",
          href: buildWaLink(
            "Hi Axentra Tech Software Solution, I would like to claim the Christmas Season 50% OFF offer for Business, Commercial and Portfolio Websites (Free Hosting, Free Domain, Modern UI/UX & Basic SEO)."
          ),
          variant: "wa",
          external: true
        },
        { text: "View Offer Card", action: "open-promo", variant: "secondary" }
      ],
      followups: [
        { label: "See Website Templates", topic: "templates", icon: "fa-laptop-code" },
        { label: "Get Custom Estimate", topic: "estimate", icon: "fa-calculator" },
        { label: "Delivery Timeline", topic: "timelines", icon: "fa-stopwatch" }
      ]
    })
  },

  services: {
    keywords: [
      "service", "services", "what do you do", "what do you offer", "solutions",
      "web development", "mobile app", "ios", "android", "ecommerce", "e-commerce",
      "online store", "ui/ux", "ui ux", "design", "custom software", "erp", "crm",
      "portal", "maintenance", "support", "saas", "api"
    ],
    build: () => ({
      html: `
        We provide full-cycle software engineering and complete web launch services in-house:
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Axentra Tech Software Solution: 10 Core Services</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-globe"></i><span><strong>Web &amp; E-Commerce Development:</strong> Custom web apps, online stores, payment gateways &amp; CMS</span></li>
            <li><i class="fas fa-mobile-screen"></i><span><strong>Mobile App Development:</strong> iOS &amp; Android apps (Flutter &amp; React Native) + store deployment</span></li>
            <li><i class="fas fa-code"></i><span><strong>Custom Software &amp; ERP:</strong> Business portals, Clinic EMR, booking &amp; CRM systems &amp; backend APIs</span></li>
            <li><i class="fas fa-pen-ruler"></i><span><strong>UI/UX Design &amp; Branding:</strong> Wireframes, prototypes, logos &amp; design systems</span></li>
            <li><i class="fas fa-server"></i><span><strong>Hosting, Domain, SSL &amp; Email:</strong> Cloud hosting, HTTPS SSL, <em>you@yourbusiness.com</em> &amp; Basic SEO</span></li>
            <li><i class="fas fa-headset"></i><span><strong>Maintenance &amp; Support:</strong> Ongoing updates, bug fixes &amp; performance monitoring</span></li>
          </ul>
        </div>
        Which solution are you planning to build?
      `,
      ctas: [
        { text: "Start Guided Estimate", action: "start-estimate", variant: "primary" },
        { text: "View Services Section", href: "#services", variant: "secondary" }
      ],
      followups: [
        { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
        { label: "Hosting, SSL & SEO", topic: "hosting", icon: "fa-server" },
        { label: "Pricing & Budgets", topic: "pricing", icon: "fa-file-invoice-dollar" }
      ]
    })
  },

  hosting: {
    keywords: [
      "hosting", "domain", "ssl", "https", "certificate", "padlock", "business email",
      "email setup", "cpanel", "dns", "seo", "google ranking", "search console", "sitemap"
    ],
    build: () => ({
      html: `
        Yes, we handle the full launch setup so your business looks credible from day one:
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Launch &amp; Infrastructure Services</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-server"></i><span><strong>Web Hosting &amp; Domain:</strong> .com / .lk registration, Cloud SSD setup, DNS &amp; cPanel</span></li>
            <li><i class="fas fa-lock"></i><span><strong>SSL Certification:</strong> Full HTTPS encryption &amp; auto-renewal management</span></li>
            <li><i class="fas fa-envelope-circle-check"></i><span><strong>Business Email Setup:</strong> Branded accounts (<em>you@yourbusiness.com</em>) with webmail &amp; mobile sync</span></li>
            <li><i class="fas fa-magnifying-glass-chart"></i><span><strong>Basic SEO Setup:</strong> On-page SEO, Google Search Console, sitemap &amp; speed tuning</span></li>
          </ul>
        </div>
        Note: Our current <strong>This Christmas Season 50% OFF</strong> offer for Business, Commercial &amp; Portfolio Websites already includes Free 1-Year Hosting, Free Domain, and Basic SEO!
      `,
      ctas: [
        { text: "Request Setup Quote", action: "open-quote", service: "Web Hosting & Domain", variant: "primary" },
        {
          text: "Ask on WhatsApp",
          href: buildWaLink("Hi Axentra Tech Software Solution, I'd like details about Web Hosting, Domain, SSL, Business Email, or SEO setup."),
          variant: "wa",
          external: true
        }
      ],
      followups: [
        { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
        { label: "All Services", topic: "services", icon: "fa-cubes" }
      ]
    })
  },

  templates: {
    keywords: [
      "template", "templates", "sample", "samples", "bakery", "restaurant", "cafe",
      "bistro", "lounge", "salon", "hair", "beauty", "spa", "portfolio template", "ready website"
    ],
    build: () => ({
      html: `
        We have <strong>6 Ready-to-Launch Website Templates</strong> that we customize with your logo, brand colors, photos, and WhatsApp lead capture:
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Ready Business Templates</span>
            <span class="assistant-card-badge">Fast Launch</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-bread-slice"></i><span><strong>Bakery Website Template:</strong> Menu catalog, gallery &amp; WhatsApp ordering</span></li>
            <li><i class="fas fa-utensils"></i><span><strong>Restaurant Website Template:</strong> Food menu, table booking &amp; Google Maps</span></li>
            <li><i class="fas fa-mug-hot"></i><span><strong>Bakery &amp; Restaurant / Bistro (Style 2):</strong> Online orders, daily specials &amp; modern dark UI</span></li>
            <li><i class="fas fa-spa"></i><span><strong>Hair &amp; Beauty Salon Template:</strong> Appointment booking, service pricing &amp; stylists</span></li>
            <li><i class="fas fa-user-astronaut"></i><span><strong>Portfolio &amp; Agency Template:</strong> Project showcase, CV download &amp; lead forms</span></li>
          </ul>
        </div>
        Need a 100% custom design instead? We build custom websites from scratch too.
      `,
      ctas: [
        { text: "Preview Templates", href: "#templates", variant: "primary" },
        {
          text: "Order via WhatsApp",
          href: buildWaLink("Hi Axentra Tech Software Solution, I am interested in launching a website using one of your business templates."),
          variant: "wa",
          external: true
        }
      ],
      followups: [
        { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
        { label: "Get Estimate", topic: "estimate", icon: "fa-calculator" }
      ]
    })
  },

  pricing: {
    keywords: [
      "price", "pricing", "cost", "how much", "rate", "budget", "fee", "charge",
      "lkr", "rupees", "usd", "expensive", "affordable", "milestone", "payment"
    ],
    build: () => ({
      html: `
        Our pricing is transparent and tailored to your exact scope, with <strong>zero recurring royalties</strong> and <strong>100% source code ownership</strong>:
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Current Pricing &amp; Budget Tiers</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-tag"></i><span><strong>This Christmas Season (50% OFF):</strong> Business, Commercial &amp; Portfolio Websites (includes Free Hosting, Domain &amp; Basic SEO)</span></li>
            <li><i class="fas fa-laptop-code"></i><span><strong>Custom Web / E-Commerce:</strong> Typically LKR 50,000 to 150,000+ depending on features</span></li>
            <li><i class="fas fa-mobile-screen"></i><span><strong>Mobile Apps &amp; SaaS Platforms:</strong> Milestone-based sprints (LKR 150,000 to 500,000+)</span></li>
            <li><i class="fas fa-building"></i><span><strong>Enterprise ERP / Clinic EMR / Custom Systems:</strong> Custom fixed-bid or dedicated team (LKR 500,000 to 1M+)</span></li>
          </ul>
        </div>
        Want a quick tailored estimate for your exact idea? It takes under 30 seconds!
      `,
      ctas: [
        { text: "Start 30-Sec Estimator", action: "start-estimate", variant: "primary" },
        { text: "Open Quote Form", action: "open-quote", variant: "secondary" }
      ],
      followups: [
        { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
        { label: "Delivery Timelines", topic: "timelines", icon: "fa-stopwatch" },
        { label: "100% Code Ownership", topic: "security", icon: "fa-shield-halved" }
      ]
    })
  },

  portfolio: {
    keywords: [
      "portfolio", "case study", "case studies", "work", "example", "examples", "ayu",
      "health", "clinic", "emr", "hospital", "medical", "banking", "fintech", "core banking",
      "am reo", "testimonial", "testimonials", "review", "reviews", "client", "clients", "live", "proof"
    ],
    build: () => ({
      html: `
        Our flagship live platform and client deliveries showcase measurable business ROI:
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Ayu Health Suite™: Cloud Clinic &amp; EMR</span>
            <span class="assistant-card-badge">Live</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-heart-pulse"></i><span><strong>Impact:</strong> 70% faster patient triage, 99.8% prescription accuracy, 10,000+ automated WhatsApp alerts</span></li>
            <li><i class="fas fa-microchip"></i><span><strong>Stack:</strong> React, Vite, Node.js, Express, Supabase (PostgreSQL RLS) &amp; WhatsApp API</span></li>
            <li><i class="fas fa-star"></i><span><strong>Client Feedback:</strong> 5-star rated by SM Nialani Samarakoon (Ayu Health) &amp; DM Keerthi Upul Disanayake (Am Reo Restaurant)</span></li>
          </ul>
        </div>
        We also engineer tailored <strong>Enterprise Web Portals, Custom ERP Systems</strong>, and cross-platform mobile apps with 100% source code ownership.
      `,
      ctas: [
        { text: "Visit Ayu Health Live", href: "https://ayuhealthsuite.online/", variant: "primary", external: true },
        { text: "Explore Case Study", href: "#portfolio", variant: "secondary" }
      ],
      followups: [
        { label: "Tech Stack", topic: "techstack", icon: "fa-code" },
        { label: "Industries We Serve", topic: "industries", icon: "fa-building" },
        { label: "Get Similar Solution", topic: "estimate", icon: "fa-calculator" }
      ]
    })
  },

  timelines: {
    keywords: [
      "timeline", "timelines", "how long", "duration", "days", "weeks", "months",
      "fast", "speed", "delivery", "turnaround", "process", "steps", "how do you work",
      "agile", "sprint", "sprints", "methodology"
    ],
    build: () => ({
      html: `
        We follow a transparent <strong>4-Step Engineering Process</strong> (Discovery → Design &amp; Prototype → Agile Dev &amp; QA → Launch &amp; Support):
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Typical Delivery Timelines</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-bolt"></i><span><strong>Business Website / Template:</strong> 3 to 7 days</span></li>
            <li><i class="fas fa-globe"></i><span><strong>Custom Corporate / E-Commerce Site:</strong> 2 to 4 weeks</span></li>
            <li><i class="fas fa-laptop-code"></i><span><strong>Custom SaaS / Web or Mobile App:</strong> 4 to 8 weeks</span></li>
            <li><i class="fas fa-network-wired"></i><span><strong>Enterprise ERP / Clinic EMR Platform:</strong> 8 to 14 weeks</span></li>
          </ul>
        </div>
        You receive regular milestone updates and live staging previews throughout development.
      `,
      ctas: [
        { text: "Discuss Your Deadline", action: "open-quote", variant: "primary" },
        { text: "See Our Process", href: "#process", variant: "secondary" }
      ],
      followups: [
        { label: "Start Estimate", topic: "estimate", icon: "fa-calculator" },
        { label: "Pricing & Packages", topic: "pricing", icon: "fa-file-invoice-dollar" }
      ]
    })
  },

  techstack: {
    keywords: [
      "tech", "technology", "technologies", "stack", "react", "angular", "vue", "node",
      "php", "java", "c#", "dotnet", ".net", "asp.net", "python", "flutter", "azure",
      "mssql", "mysql", "mongodb", "postgres", "supabase", "typescript", "wordpress", "git"
    ],
    build: () => ({
      html: `
        Our engineers work across modern, production-proven web, mobile, and enterprise technologies:
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Axentra Tech Software Solution Engineering Stack</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-code"></i><span><strong>Frontend:</strong> React, TypeScript, Angular, HTML5, CSS3, JavaScript, WordPress</span></li>
            <li><i class="fas fa-mobile-screen"></i><span><strong>Mobile:</strong> Flutter &amp; React Native (iOS &amp; Android)</span></li>
            <li><i class="fas fa-server"></i><span><strong>Backend:</strong> Node.js, ASP.NET / C#, Java, PHP, Python</span></li>
            <li><i class="fas fa-database"></i><span><strong>Cloud &amp; Databases:</strong> Azure, PostgreSQL / Supabase, MSSQL, MySQL, MongoDB, Git</span></li>
          </ul>
        </div>
      `,
      ctas: [
        { text: "Request Tech Consultation", action: "open-quote", variant: "primary" },
        { text: "See Live Systems", topicLink: "portfolio", href: "#portfolio", variant: "secondary" }
      ],
      followups: [
        { label: "Ayu Health Case Study", topic: "portfolio", icon: "fa-heart-pulse" },
        { label: "Security & Code Ownership", topic: "security", icon: "fa-shield-halved" }
      ]
    })
  },

  industries: {
    keywords: [
      "industry", "industries", "sector", "sectors", "healthcare", "education", "school",
      "retail", "finance", "hospitality", "hotel", "tourism", "real estate", "property",
      "manufacturing", "warehouse", "startup", "startups", "mvp"
    ],
    build: () => ({
      html: `
        We build tailored software across <strong>8 core industries</strong>:
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Industries We Serve</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-heartbeat"></i><span><strong>Healthcare &amp; Finance:</strong> Clinic EMR portals, telemedicine, loan &amp; banking platforms</span></li>
            <li><i class="fas fa-shopping-cart"></i><span><strong>Retail, E-Commerce &amp; Hospitality:</strong> Online stores, POS, hotel &amp; restaurant booking systems</span></li>
            <li><i class="fas fa-graduation-cap"></i><span><strong>Education &amp; Real Estate:</strong> LMS portals, online exams, property listing &amp; agent CRMs</span></li>
            <li><i class="fas fa-industry"></i><span><strong>Manufacturing &amp; Startups:</strong> Supply chain ERPs, production tracking &amp; rapid startup MVPs</span></li>
          </ul>
        </div>
        Tell me your industry and I can help estimate the right software solution!
      `,
      ctas: [
        { text: "Estimate My Project", action: "start-estimate", variant: "primary" }
      ],
      followups: [
        { label: "Our Core Services", topic: "services", icon: "fa-cubes" },
        { label: "Ready Templates", topic: "templates", icon: "fa-laptop-code" }
      ]
    })
  },

  team: {
    keywords: [
      "team", "who", "founder", "ceo", "owner", "people", "staff", "engineer", "engineers",
      "weerasinghe", "udayangani", "sandaruwan", "gayan", "nadeesha", "about", "company", "axentra"
    ],
    build: () => ({
      html: `
        <strong>Axentra Tech Software Solution</strong> (founded in 2024 in Pannipitiya, Colombo, Sri Lanka) is a full-cycle software engineering company led by dedicated specialists:
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Leadership &amp; Engineering Team</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-user-tie"></i><span><strong>WMHS Weerasinghe:</strong> CEO &amp; Founder</span></li>
            <li><i class="fas fa-chart-pie"></i><span><strong>M. Udayangani:</strong> Lead Business Analyst</span></li>
            <li><i class="fas fa-laptop-code"></i><span><strong>K. Sandaruwan:</strong> Senior Software Engineer</span></li>
            <li><i class="fas fa-list-check"></i><span><strong>Gayan Nadeesha:</strong> Project Manager</span></li>
          </ul>
        </div>
        We communicate transparently in both <strong>English &amp; Sinhala</strong>.
      `,
      ctas: [
        { text: "Meet Our Team", href: "#team", variant: "secondary" },
        { text: "Contact Our Team", href: "#contact", variant: "primary" }
      ],
      followups: [
        { label: "Office & Hours", topic: "contact", icon: "fa-headset" },
        { label: "Careers & Hiring", topic: "careers", icon: "fa-briefcase" }
      ]
    })
  },

  security: {
    keywords: [
      "nda", "security", "secure", "ip", "intellectual property", "ownership",
      "source code", "confidential", "privacy", "contract", "royalty", "royalties", "guarantee"
    ],
    build: () => ({
      html: `
        Your business confidentiality and ownership are protected from day one:
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Engineering &amp; IP Guarantee</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-code"></i><span><strong>100% Full Source Code Ownership:</strong> All repositories, schemas, and IP belong to you with zero recurring royalties</span></li>
            <li><i class="fas fa-file-contract"></i><span><strong>Bilateral NDAs:</strong> Available prior to any discovery or architecture call</span></li>
            <li><i class="fas fa-shield-halved"></i><span><strong>Production Security:</strong> Encrypted databases, Row-Level Security (RLS) &amp; SSL/HTTPS best practices</span></li>
          </ul>
        </div>
      `,
      ctas: [
        { text: "Book Confidential Call", action: "open-quote", variant: "primary" }
      ],
      followups: [
        { label: "Our Process", topic: "timelines", icon: "fa-stopwatch" },
        { label: "Contact Us", topic: "contact", icon: "fa-headset" }
      ]
    })
  },

  careers: {
    keywords: [
      "career", "careers", "job", "jobs", "vacancy", "vacancies", "hiring",
      "intern", "internship", "cv", "resume", "apply", "join team"
    ],
    build: () => ({
      html: `
        Thank you for your interest in joining <strong>Axentra Tech Software Solution</strong>!
        <div class="assistant-info-card">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Careers Status</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-briefcase"></i><span>We have <strong>no open positions right now</strong>, but our team is growing.</span></li>
            <li><i class="fas fa-envelope"></i><span>Feel free to send your CV to <strong>axentrat@gmail.com</strong>. We review profiles for upcoming openings.</span></li>
          </ul>
        </div>
      `,
      ctas: [
        {
          text: "Email Your CV",
          href: "mailto:axentrat@gmail.com?subject=Career%20Inquiry%20-%20Axentra%20Tech%20Software%20Solution",
          variant: "primary"
        },
        { text: "View Careers Section", href: "#careers", variant: "secondary" }
      ],
      followups: [
        { label: "Meet Our Team", topic: "team", icon: "fa-users" },
        { label: "Our Tech Stack", topic: "techstack", icon: "fa-code" }
      ]
    })
  },

  contact: {
    keywords: [
      "contact", "call", "phone", "number", "whatsapp", "email", "mail", "office",
      "address", "location", "where", "pannipitiya", "colombo", "sri lanka", "hours",
      "open", "closed", "time", "timing", "human", "agent", "person", "talk", "speak", "meeting"
    ],
    build: () => {
      const status = getSriLankaOfficeStatus();
      return {
        html: `
          Here is how you can reach the <strong>Axentra Tech Software Solution</strong> team directly:
          <div class="assistant-info-card">
            <div class="assistant-card-head">
              <span class="assistant-card-title">Axentra Tech Software Solution (Colombo Office)</span>
              <span class="assistant-card-badge ${status.isOpen ? "assistant-card-badge--open" : "assistant-card-badge--closed"}">
                ${status.isOpen ? "Open Now" : "Closed Now"}
              </span>
            </div>
            <ul class="assistant-list">
              <li><i class="fab fa-whatsapp" style="color:#25d366;"></i><span><strong>WhatsApp / Call:</strong> <a href="tel:+94771757556" style="color:#059669;font-weight:700;">077 175 7556</a> (+94 77 175 7556)</span></li>
              <li><i class="fas fa-envelope"></i><span><strong>Email:</strong> <a href="mailto:axentrat@gmail.com" style="color:#059669;font-weight:600;">axentrat@gmail.com</a></span></li>
              <li><i class="fas fa-location-dot"></i><span><strong>Office:</strong> Pannipitiya, Colombo, Sri Lanka</span></li>
              <li><i class="fas fa-clock"></i><span><strong>Hours (SLT):</strong> Mon to Fri: 9:00 AM to 6:00 PM | Sat: 10:00 AM to 2:00 PM</span></li>
              <li><i class="fas fa-language"></i><span><strong>Support:</strong> English &amp; Sinhala | Replies within 2 to 4 business hours</span></li>
            </ul>
          </div>
        `,
        ctas: [
          {
            text: "Chat Live on WhatsApp",
            href: buildWaLink("Hi Axentra Tech Software Solution, I would like to connect with your team regarding a project."),
            variant: "wa",
            external: true
          },
          { text: "Open Quote Form", action: "open-quote", variant: "secondary" }
        ],
        followups: [
          { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
          { label: "Start Guided Estimate", topic: "estimate", icon: "fa-calculator" }
        ]
      };
    }
  }
};

function initChatbot() {
  const container = document.getElementById("chatbot-container");
  const toggleBtn = document.getElementById("chatbot-toggle");
  const closeBtn = document.getElementById("chatbot-close");
  const expandBtn = document.getElementById("chatbot-expand");
  const resetBtn = document.getElementById("chatbot-reset");
  const messagesEl = document.getElementById("chatbot-messages");
  const typingEl = document.getElementById("chatbot-typing");
  const formEl = document.getElementById("chatbot-form");
  const inputEl = document.getElementById("chatbot-input");
  const teaserEl = document.getElementById("chatbot-teaser");
  const teaserClose = document.getElementById("teaser-close");
  const liveStatusEl = document.getElementById("chatbot-live-status");

  if (!container || !toggleBtn || !messagesEl) return;

  // Update header status badge with real-time Sri Lanka business hours
  if (liveStatusEl) {
    const officeStatus = getSriLankaOfficeStatus();
    liveStatusEl.textContent = officeStatus.isOpen
      ? "Online • Office Open Now (Colombo)"
      : "Online 24/7 • Business & Solutions Desk";
  }

  let estimatorState = null; // { step: 1|2|3, projectType, budget, timeline }

  function getTimeString() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function clearEphemeralPrompts() {
    messagesEl.querySelectorAll(".assistant-followups, .assistant-choice-grid").forEach((el) => {
      el.remove();
    });
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function appendUserMessage(plainText) {
    clearEphemeralPrompts();
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("chat-msg", "user");
    msgDiv.innerHTML = `<div class="chat-bubble">${escapeAssistantHtml(plainText)}</div><span class="chat-time">${getTimeString()}</span>`;
    messagesEl.appendChild(msgDiv);
    scrollToBottom();
  }

  function wireCtaAction(btn, cta) {
    btn.addEventListener("click", (e) => {
      if (cta.action === "start-estimate") {
        e.preventDefault();
        triggerTopic("estimate");
        return;
      }
      if (cta.action === "open-quote") {
        e.preventDefault();
        closeChat();
        if (typeof window.openQuoteModal === "function") {
          window.openQuoteModal(cta.service || "");
        } else {
          window.location.hash = "#contact";
        }
        return;
      }
      if (cta.action === "open-promo") {
        e.preventDefault();
        closeChat();
        const promoBtn = document.querySelector(".open-promo-modal");
        if (promoBtn) {
          promoBtn.click();
        } else {
          const modal = document.getElementById("corpPromoModal");
          if (modal) modal.style.display = "flex";
        }
        return;
      }
      if (cta.href && cta.href.startsWith("#")) {
        closeChat();
      }
    });
  }

  function appendAssistantMessage({ html, ctas, followups, choices }) {
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("chat-msg", "bot");

    const avatarDiv = document.createElement("div");
    avatarDiv.className = "assistant-msg-avatar";
    avatarDiv.innerHTML = `<img src="assets/axentra_ai_avatar.svg?v=2" alt="Axentra Assistant" width="26" height="26" />`;

    const bodyDiv = document.createElement("div");
    bodyDiv.className = "assistant-msg-body";

    const senderSpan = document.createElement("span");
    senderSpan.className = "assistant-msg-sender";
    senderSpan.textContent = "Axentra Assistant";

    const bubbleDiv = document.createElement("div");
    bubbleDiv.className = "chat-bubble";
    bubbleDiv.innerHTML = html;

    if (Array.isArray(ctas) && ctas.length) {
      const ctaRow = document.createElement("div");
      ctaRow.className = "assistant-cta-row";
      ctas.forEach((cta) => {
        const isLink = Boolean(cta.href);
        const el = document.createElement(isLink ? "a" : "button");
        el.className = "chat-cta-btn";
        if (cta.variant === "wa") el.classList.add("wa-btn");
        if (cta.variant === "secondary") el.classList.add("secondary-btn");
        if (isLink) {
          el.href = cta.href;
          if (cta.external) {
            el.target = "_blank";
            el.rel = "noopener noreferrer";
          }
        } else {
          el.type = "button";
        }
        const iconHtml =
          cta.variant === "wa"
            ? `<i class="fab fa-whatsapp"></i>`
            : `<i class="fas fa-arrow-right"></i>`;
        el.innerHTML = cta.variant === "wa" ? `${iconHtml}<span>${cta.text}</span>` : `<span>${cta.text}</span>${iconHtml}`;
        wireCtaAction(el, cta);
        ctaRow.appendChild(el);
      });
      bubbleDiv.appendChild(ctaRow);
    }

    if (Array.isArray(choices) && choices.length) {
      const choiceGrid = document.createElement("div");
      choiceGrid.className = "assistant-choice-grid";
      choices.forEach((choice) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "assistant-choice-btn";
        btn.innerHTML = `<span><i class="fas ${choice.icon || "fa-circle-dot"} choice-ico"></i>${choice.label}</span><i class="fas fa-chevron-right choice-arrow"></i>`;
        btn.addEventListener("click", () => {
          handleEstimatorChoice(choice);
        });
        choiceGrid.appendChild(btn);
      });
      bubbleDiv.appendChild(choiceGrid);
    }

    const timeSpan = document.createElement("span");
    timeSpan.className = "chat-time";
    timeSpan.textContent = getTimeString();

    bodyDiv.appendChild(senderSpan);
    bodyDiv.appendChild(bubbleDiv);

    if (Array.isArray(followups) && followups.length) {
      const followWrap = document.createElement("div");
      followWrap.className = "assistant-followups";
      followups.forEach((item) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "assistant-followup-btn";
        pill.innerHTML = `<i class="fas ${item.icon || "fa-sparkles"}"></i><span>${item.label}</span>`;
        pill.addEventListener("click", () => {
          triggerTopic(item.topic, item.label);
        });
        followWrap.appendChild(pill);
      });
      bodyDiv.appendChild(followWrap);
    }

    bodyDiv.appendChild(timeSpan);
    msgDiv.appendChild(avatarDiv);
    msgDiv.appendChild(bodyDiv);
    messagesEl.appendChild(msgDiv);
    scrollToBottom();
  }

  function showTypingThenReply(replyFn, delayMs) {
    typingEl.style.display = "flex";
    scrollToBottom();
    setTimeout(() => {
      typingEl.style.display = "none";
      replyFn();
    }, delayMs || 420);
  }

  /* ---- Interactive 3-Step Guided Project Estimator ---- */
  function startGuidedEstimate(showUserBubble) {
    estimatorState = { step: 1, projectType: "", budget: "", timeline: "" };
    if (showUserBubble) {
      appendUserMessage("I'd like a project estimate");
    }
    showTypingThenReply(() => {
      appendAssistantMessage({
        html: "I'd be happy to prepare a quick project brief &amp; estimate for you!<br><br><strong>Step 1 of 3:</strong> What are you looking to build?",
        choices: [
          { label: "Christmas 50% OFF: Business, Commercial & Portfolio Website", value: "Christmas Season 50% OFF Website (Business / Commercial / Portfolio)", icon: "fa-tag" },
          { label: "Custom Website or E-Commerce Store", value: "Custom Website / E-Commerce Store", icon: "fa-globe" },
          { label: "Mobile App (Android / iOS)", value: "Mobile App (Flutter / React Native)", icon: "fa-mobile-screen" },
          { label: "Custom Software, ERP or Clinic EMR", value: "Custom Software / ERP / Clinic EMR", icon: "fa-layer-group" }
        ]
      });
    }, 360);
  }

  function handleEstimatorChoice(choice) {
    if (!estimatorState) return;
    appendUserMessage(choice.label);

    if (estimatorState.step === 1) {
      estimatorState.projectType = choice.value;
      estimatorState.step = 2;
      showTypingThenReply(() => {
        appendAssistantMessage({
          html: `Got it! <strong>${escapeAssistantHtml(estimatorState.projectType)}</strong>.<br><br><strong>Step 2 of 3:</strong> What is your approximate budget range?`,
          choices: [
            { label: "Christmas Season 50% OFF Website Package", value: "Christmas Season 50% OFF Website Package", icon: "fa-bolt" },
            { label: "Under LKR 50,000", value: "Under LKR 50,000", icon: "fa-wallet" },
            { label: "LKR 50,000 to 150,000", value: "LKR 50,000 to 150,000", icon: "fa-coins" },
            { label: "LKR 150,000 to 500,000+", value: "LKR 150,000 to 500,000+", icon: "fa-building" },
            { label: "Not sure yet (recommend best option)", value: "Flexible / Need recommendation", icon: "fa-circle-question" }
          ]
        });
      }, 360);
      return;
    }

    if (estimatorState.step === 2) {
      estimatorState.budget = choice.value;
      estimatorState.step = 3;
      showTypingThenReply(() => {
        appendAssistantMessage({
          html: "<strong>Step 3 of 3:</strong> When would you like to launch?",
          choices: [
            { label: "ASAP (1 to 2 Weeks)", value: "ASAP (1 to 2 Weeks)", icon: "fa-rocket" },
            { label: "Within 1 Month", value: "Within 1 Month", icon: "fa-calendar-days" },
            { label: "2 to 3 Months", value: "2 to 3 Months", icon: "fa-calendar-check" },
            { label: "Flexible Timeline", value: "Flexible", icon: "fa-clock" }
          ]
        });
      }, 360);
      return;
    }

    if (estimatorState.step === 3) {
      estimatorState.timeline = choice.value;
      const summary = { ...estimatorState };
      estimatorState = null;

      const waSummaryText =
        `Hi Axentra Tech Software Solution,\n\nI used the Axentra Assistant to prepare my project brief:\n` +
        `• Solution: ${summary.projectType}\n` +
        `• Budget: ${summary.budget}\n` +
        `• Target Launch: ${summary.timeline}\n\n` +
        `Please share your estimated quote and next steps.`;

      const quoteServiceMap = summary.projectType.includes("50% OFF")
        ? "Special Business Website Offer"
        : summary.projectType.includes("Mobile")
        ? "Mobile App Development"
        : summary.projectType.includes("ERP")
        ? "Custom Software Development"
        : "Custom Website & Templates";

      showTypingThenReply(() => {
        appendAssistantMessage({
          html: `
            Your project brief is ready! Send it directly to our team for an exact quote within 2 to 4 hours:
            <div class="assistant-info-card assistant-info-card--offer">
              <div class="assistant-card-head">
                <span class="assistant-card-title">Your Project Summary</span>
                <span class="assistant-card-badge">Ready</span>
              </div>
              <ul class="assistant-list">
                <li><i class="fas fa-layer-group"></i><span><strong>Solution:</strong> ${escapeAssistantHtml(summary.projectType)}</span></li>
                <li><i class="fas fa-coins"></i><span><strong>Budget:</strong> ${escapeAssistantHtml(summary.budget)}</span></li>
                <li><i class="fas fa-calendar-check"></i><span><strong>Launch Goal:</strong> ${escapeAssistantHtml(summary.timeline)}</span></li>
                <li><i class="fas fa-shield-halved"></i><span><strong>Included:</strong> 100% source code ownership &amp; free discovery call</span></li>
              </ul>
            </div>
          `,
          ctas: [
            { text: "Send Brief on WhatsApp", href: buildWaLink(waSummaryText), variant: "wa", external: true },
            { text: "Open Quote Form", action: "open-quote", service: quoteServiceMap, variant: "secondary" }
          ],
          followups: [
            { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
            { label: "Contact & Office Hours", topic: "contact", icon: "fa-headset" }
          ]
        });
      }, 420);
    }
  }

  function matchAssistantIntent(rawText) {
    const text = rawText.toLowerCase().trim();

    // Conversational greetings
    if (/^(hi|hello|hey|good morning|good afternoon|good evening|ayubowan|kohomada|greetings|yo)[\s!.,?]*$/i.test(text)) {
      return {
        type: "greeting",
        payload: {
          html: "Hello! Welcome to <strong>Axentra Tech Software Solution</strong>. I'm your virtual business assistant.<br><br>I can help you explore our <strong>This Christmas Season 50% OFF</strong> offer on Business, Commercial &amp; Portfolio Websites, custom software services, ready templates, Ayu Health Suite™, or prepare a quick project estimate. What can I help you with today?",
          followups: [
            { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
            { label: "Get Project Estimate", topic: "estimate", icon: "fa-calculator" },
            { label: "Our Services", topic: "services", icon: "fa-cubes" },
            { label: "Contact & Hours", topic: "contact", icon: "fa-headset" }
          ]
        }
      };
    }

    // Polite thanks / goodbye
    if (/^(thanks|thank you|thx|ty|ok|okay|great|awesome|cool|bye|goodbye|see you)[\s!.,]*$/i.test(text)) {
      return {
        type: "thanks",
        payload: {
          html: "You're very welcome! If you'd like to discuss your project directly with our Colombo team, we're just a message away on WhatsApp at <strong>077 175 7556</strong>.",
          ctas: [
            {
              text: "Chat on WhatsApp",
              href: buildWaLink("Hi Axentra Tech Software Solution, I was just chatting with your website assistant and would like to speak with your team."),
              variant: "wa",
              external: true
            }
          ],
          followups: [
            { label: "Start New Estimate", topic: "estimate", icon: "fa-calculator" },
            { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" }
          ]
        }
      };
    }

    // Guided estimate intent
    if (
      /\b(estimate|quote|quotation|build a website|build an app|need a website|want a website|want an app|start a project|new project|custom quote)\b/i.test(
        text
      )
    ) {
      return { type: "estimate" };
    }

    // Assistant capabilities / help
    if (/\b(who are you|what can you do|help me|menu|options)\b/i.test(text)) {
      return {
        type: "help",
        payload: {
          html: "I'm the <strong>Axentra Tech Software Solution Business Assistant</strong>. You can ask me about our company, pricing, our <strong>This Christmas Season 50% OFF</strong> offer for Business, Commercial &amp; Portfolio Websites, our 10 services, website templates, Ayu Health Suite™, tech stack, team, office hours, or start an instant 3-step project estimate.",
          followups: [
            { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
            { label: "Start 3-Step Estimate", topic: "estimate", icon: "fa-calculator" },
            { label: "Services & Templates", topic: "services", icon: "fa-cubes" },
            { label: "Office & Hours", topic: "contact", icon: "fa-headset" }
          ]
        }
      };
    }

    // Weighted keyword matching across all business topics
    let bestKey = null;
    let bestScore = 0;

    Object.keys(ASSISTANT_TOPICS).forEach((key) => {
      const topic = ASSISTANT_TOPICS[key];
      let score = 0;
      topic.keywords.forEach((kw) => {
        if (text.includes(kw)) {
          score += kw.length + (kw.includes(" ") ? 6 : 2);
        }
      });
      if (score > bestScore) {
        bestScore = score;
        bestKey = key;
      }
    });

    if (bestKey && bestScore > 0) {
      return { type: "topic", key: bestKey };
    }

    return { type: "fallback" };
  }

  function triggerTopic(topicKey, customUserLabel) {
    if (topicKey === "estimate") {
      startGuidedEstimate(true);
      return;
    }
    const labels = {
      offer: "Tell me about the 50% OFF Website Offer",
      services: "What services does Axentra Tech Software Solution offer?",
      hosting: "Tell me about Hosting, Domain, SSL & SEO",
      templates: "Show me your ready website templates",
      pricing: "What are your pricing and budget ranges?",
      portfolio: "Tell me about Ayu Health Suite & case studies",
      timelines: "What are your delivery timelines & process?",
      techstack: "What technologies do you use?",
      industries: "Which industries do you serve?",
      team: "Who is behind Axentra Tech Software Solution?",
      security: "Do I get 100% source code ownership & NDA?",
      careers: "Are there any open job vacancies?",
      contact: "Share your contact details & office hours"
    };

    estimatorState = null;
    appendUserMessage(customUserLabel || labels[topicKey] || topicKey);

    const topicObj = ASSISTANT_TOPICS[topicKey];
    if (topicObj) {
      showTypingThenReply(() => {
        appendAssistantMessage(topicObj.build());
      });
    }
  }

  function handleUserInput(rawText) {
    // If mid-estimator and user typed a free-text answer instead of clicking a button
    if (estimatorState && rawText.length >= 2 && !/\b(cancel|stop|reset|menu|contact|offer|hours)\b/i.test(rawText)) {
      handleEstimatorChoice({ label: rawText, value: rawText });
      return;
    }

    estimatorState = null;
    appendUserMessage(rawText);
    inputEl.value = "";

    const intent = matchAssistantIntent(rawText);

    if (intent.type === "estimate") {
      startGuidedEstimate(false);
      return;
    }

    showTypingThenReply(() => {
      if (intent.type === "topic") {
        appendAssistantMessage(ASSISTANT_TOPICS[intent.key].build());
      } else if (intent.payload) {
        appendAssistantMessage(intent.payload);
      } else {
        appendAssistantMessage({
          html: `Thanks for asking! Let me connect your question directly with our Colombo engineering team, or you can pick one of our quick business topics below:<br><br><i class="fas fa-phone" style="color:#059669;margin-right:5px;"></i><strong>077 175 7556</strong> &nbsp;•&nbsp; <i class="fas fa-envelope" style="color:#059669;margin-right:5px;"></i><strong>axentrat@gmail.com</strong>`,
          ctas: [
            {
              text: "Ask Our Team on WhatsApp",
              href: buildWaLink(`Hi Axentra Tech Software Solution, I have a question: ${rawText}`),
              variant: "wa",
              external: true
            },
            { text: "Request Free Quote", action: "open-quote", variant: "secondary" }
          ],
          followups: [
            { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
            { label: "Our 10 Services", topic: "services", icon: "fa-cubes" },
            { label: "Get Estimate", topic: "estimate", icon: "fa-calculator" },
            { label: "Contact & Hours", topic: "contact", icon: "fa-headset" }
          ]
        });
      }
    });
  }

  function renderWelcomeGreeting() {
    estimatorState = null;
    messagesEl.innerHTML = "";
    const status = getSriLankaOfficeStatus();
    appendAssistantMessage({
      html: `
        Hi! I'm the <strong>Axentra Tech Software Solution Business Assistant</strong>.<br><br>
        We're a Sri Lanka-based software company in <strong>Pannipitiya, Colombo</strong> specializing in custom software, mobile apps, and modern websites.
        <div class="assistant-info-card assistant-info-card--offer">
          <div class="assistant-card-head">
            <span class="assistant-card-title">Current Highlight</span>
            <span class="assistant-card-badge">50% OFF</span>
          </div>
          <ul class="assistant-list">
            <li><i class="fas fa-rocket"></i><span><strong>This Christmas Season: 50% OFF</strong> Business, Commercial &amp; Portfolio Websites (Free Hosting, Free Domain, UI/UX &amp; Basic SEO)</span></li>
            <li><i class="fas fa-clock"></i><span>${status.label}</span></li>
          </ul>
        </div>
        How can I help your business today?
      `,
      followups: [
        { label: "50% OFF Web Offer", topic: "offer", icon: "fa-tag" },
        { label: "Get Project Estimate", topic: "estimate", icon: "fa-calculator" },
        { label: "Services & Templates", topic: "services", icon: "fa-cubes" },
        { label: "Contact & Hours", topic: "contact", icon: "fa-headset" }
      ]
    });
  }

  // Wire Context Bar & Persistent Quick-Topic Bar buttons
  container.querySelectorAll("[data-assistant-topic]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.getAttribute("data-assistant-topic");
      if (topic) triggerTopic(topic);
    });
  });

  const TEASER_DELAY_MS = 3800; // Polite delay so user first experiences hero branding
  const TEASER_STORAGE_KEY = "axentra_chat_teaser_dismissed";
  let teaserTimer = null;

  function dismissTeaser(permanent) {
    if (teaserTimer) {
      clearTimeout(teaserTimer);
      teaserTimer = null;
    }
    if (teaserEl) {
      teaserEl.classList.remove("visible");
      teaserEl.classList.add("hidden");
    }
    if (permanent) {
      try {
        sessionStorage.setItem(TEASER_STORAGE_KEY, "true");
      } catch (e) {}
    }
  }

  function scheduleTeaserEntrance() {
    if (!teaserEl || !container) return;
    try {
      if (sessionStorage.getItem(TEASER_STORAGE_KEY) === "true") return;
    } catch (e) {}

    teaserTimer = setTimeout(() => {
      if (!container.classList.contains("open") && !teaserEl.classList.contains("hidden")) {
        teaserEl.classList.add("visible");
      }
    }, TEASER_DELAY_MS);
  }

  function openChat() {
    dismissTeaser(true);
    container.classList.add("open");
    toggleBtn.setAttribute("aria-expanded", "true");
    setTimeout(() => inputEl && inputEl.focus(), 300);
  }

  function closeChat() {
    container.classList.remove("open", "expanded");
    toggleBtn.setAttribute("aria-expanded", "false");
    if (expandBtn) {
      const ico = expandBtn.querySelector("i");
      if (ico) ico.className = "fas fa-expand";
      expandBtn.setAttribute("title", "Expand full view");
    }
  }

  function toggleExpand() {
    const isExpanded = container.classList.toggle("expanded");
    if (expandBtn) {
      const ico = expandBtn.querySelector("i");
      if (ico) ico.className = isExpanded ? "fas fa-compress" : "fas fa-expand";
      expandBtn.setAttribute("title", isExpanded ? "Exit full view" : "Expand full view");
    }
    setTimeout(scrollToBottom, 180);
  }

  function toggleChat() {
    if (container.classList.contains("open")) {
      closeChat();
    } else {
      openChat();
    }
  }

  // Event Listeners
  toggleBtn.addEventListener("click", toggleChat);
  closeBtn && closeBtn.addEventListener("click", closeChat);
  expandBtn && expandBtn.addEventListener("click", toggleExpand);
  resetBtn && resetBtn.addEventListener("click", renderWelcomeGreeting);

  if (teaserEl) {
    teaserEl.addEventListener("click", openChat);
  }
  if (teaserClose) {
    teaserClose.addEventListener("click", (e) => {
      e.stopPropagation();
      dismissTeaser(true);
    });
  }

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = inputEl.value.trim();
    if (!query) return;
    handleUserInput(query);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && container.classList.contains("open")) {
      closeChat();
    }
  });

  // Render initial greeting & schedule gentle teaser entrance
  renderWelcomeGreeting();
  scheduleTeaserEntrance();
}

function initSocialSideDock() {
  const dock = document.getElementById("social-side-dock");
  if (!dock) return;

  const items = dock.querySelectorAll(".social-side-item");
  let lastTapTime = 0;
  let lastTappedItem = null;

  items.forEach((item) => {
    item.addEventListener("click", function (e) {
      const isTouch = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
      if (!isTouch) return; // Desktop mouse hover handled via CSS

      const currentTime = new Date().getTime();
      const tapInterval = currentTime - lastTapTime;
      const isExpanded = item.classList.contains("expanded");

      // Double tap detected -> collapse
      if (isExpanded && lastTappedItem === item && tapInterval < 450 && tapInterval > 0) {
        e.preventDefault();
        item.classList.remove("expanded");
        lastTappedItem = null;
        lastTapTime = 0;
        return;
      }

      // First tap -> expand to reveal name and link
      if (!isExpanded) {
        e.preventDefault();
        items.forEach((other) => other.classList.remove("expanded"));
        item.classList.add("expanded");
        lastTappedItem = item;
        lastTapTime = currentTime;
      } else {
        // Second single tap while expanded -> navigate to social profile
        setTimeout(() => {
          item.classList.remove("expanded");
          lastTappedItem = null;
        }, 500);
      }
    });
  });

  // Tap outside dock collapses any active item
  document.addEventListener("click", (e) => {
    if (!dock.contains(e.target)) {
      items.forEach((item) => item.classList.remove("expanded"));
      lastTappedItem = null;
    }
  });

  document.addEventListener(
    "touchstart",
    (e) => {
      if (!dock.contains(e.target)) {
        items.forEach((item) => item.classList.remove("expanded"));
        lastTappedItem = null;
      }
    },
    { passive: true }
  );
}

function initCookieConsent() {
  const card = document.getElementById("cookie-consent-card");
  const acceptBtn = document.getElementById("cookie-accept-btn");
  const declineBtn = document.getElementById("cookie-decline-btn");
  const closeBtn = document.getElementById("cookie-close-btn");

  if (!card) return;

  const CONSENT_KEY = "axentra_cookie_consent";
  const savedConsent = localStorage.getItem(CONSENT_KEY);

  function showBanner() {
    card.style.display = "block";
    setTimeout(() => {
      card.classList.add("visible");
    }, 60);
  }

  function hideBanner(choice) {
    if (choice) {
      try {
        localStorage.setItem(CONSENT_KEY, choice);
      } catch (err) {
        console.warn("Could not save cookie consent:", err);
      }
    }
    card.classList.remove("visible");
    setTimeout(() => {
      card.style.display = "none";
    }, 450);
  }

  // Show banner if not previously accepted or declined
  if (!savedConsent) {
    setTimeout(showBanner, 1200);
  }

  acceptBtn && acceptBtn.addEventListener("click", () => hideBanner("accepted"));
  declineBtn && declineBtn.addEventListener("click", () => hideBanner("declined"));
  closeBtn && closeBtn.addEventListener("click", () => hideBanner("dismissed"));
}

function initShowcaseSlider() {
  const slider = document.getElementById("showcaseSlider");
  if (!slider) return;

  const slides = slider.querySelectorAll(".hero-slide, .showcase-slide");
  const prevBtn = document.getElementById("showcasePrev");
  const nextBtn = document.getElementById("showcaseNext");
  const videoToggleBtn = document.getElementById("heroVideoToggle");
  const indicatorContainer = document.getElementById("showcaseIndicators");
  const dots = indicatorContainer ? indicatorContainer.querySelectorAll(".showcase-dot") : [];
  const tabs = document.querySelectorAll(".showcase-tab-btn");
  const progressBar = document.getElementById("showcaseProgressBar");
  const slideVideos = slider.querySelectorAll(".hero-slide-video");

  if (!slides.length) return;

  let currentIndex = 0;
  let progressAnim = null;
  let startTime = null;
  let pausedElapsed = 0;
  let isPaused = false;
  let isHeroInView = true;
  let isVideoUserPaused = false;
  const AUTO_PLAY_DELAY = 7000; // 7-second showcase sequence for smooth video viewing

  function tryPlayVideo(video) {
    if (!video || video.classList.contains("is-error")) return;
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("x5-playsinline", "true");
    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (video.readyState >= 2) {
            video.classList.remove("is-error");
            video.classList.add("is-ready");
          }
        })
        .catch(() => {
          // Keep clean fallback backdrop visible until playback unlocks on user gesture or buffer ready
          video.classList.remove("is-ready");
          video.addEventListener(
            "canplay",
            () => {
              if (!isVideoUserPaused && isHeroInView && !document.hidden) {
                const retry = video.play();
                if (retry && typeof retry.catch === "function") retry.catch(() => {});
              }
            },
            { once: true }
          );
        });
    }
  }

  // Prepare each slide video; smoothly fade in only when actual frames are playing
  slideVideos.forEach((video) => {
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "true");
    video.setAttribute("x5-playsinline", "true");

    const markReady = () => {
      if (!video.paused && !video.ended && video.readyState >= 2) {
        video.classList.remove("is-error");
        video.classList.add("is-ready");
      }
    };
    const markError = () => {
      video.classList.add("is-error");
      video.classList.remove("is-ready");
    };

    video.addEventListener("playing", markReady);
    video.addEventListener("timeupdate", () => {
      if (video.currentTime > 0 && !video.classList.contains("is-ready")) {
        markReady();
      }
    });
    video.addEventListener("loadeddata", markReady);
    video.addEventListener("canplay", markReady);
    video.addEventListener("error", markError);
    const sourceEl = video.querySelector("source");
    if (sourceEl) {
      sourceEl.addEventListener("error", markError);
    }
  });

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const isDataSaverOrSlowNet = Boolean(
    conn && (conn.saveData || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")
  );

  function syncSlideVideos() {
    if (!slideVideos.length || isDataSaverOrSlowNet) return;
    const shouldPlayActive = !isVideoUserPaused && isHeroInView && !document.hidden;
    const isMobileViewport = window.innerWidth <= 768;
    const nextIndex = (currentIndex + 1) % slides.length;
    slides.forEach((slide, i) => {
      const video = slide.querySelector(".hero-slide-video");
      if (!video) return;
      if (i === currentIndex && shouldPlayActive) {
        if (video.readyState === 0) {
          video.load();
        }
        tryPlayVideo(video);
      } else {
        // On mobile, only pre-buffer next video on desktop/tablet to save cellular bandwidth & decoder RAM
        if (!isMobileViewport && i === nextIndex && video.readyState === 0) {
          video.load();
        }
        video.pause();
      }
    });
  }

  // Unlock playback on first mobile/desktop user interaction if autoplay policy deferred it
  const unlockAutoplay = () => {
    syncSlideVideos();
  };
  document.addEventListener("pointerdown", unlockAutoplay, { once: true, passive: true });
  document.addEventListener("touchstart", unlockAutoplay, { once: true, passive: true });
  document.addEventListener("scroll", unlockAutoplay, { once: true, passive: true });
  document.addEventListener("keydown", unlockAutoplay, { once: true, passive: true });

  function updateVideoToggleUI() {
    if (!videoToggleBtn) return;
    const icon = videoToggleBtn.querySelector("i");
    if (isVideoUserPaused) {
      if (icon) icon.className = "fas fa-play";
      videoToggleBtn.setAttribute("aria-label", "Play background video");
      videoToggleBtn.setAttribute("title", "Play background video");
    } else {
      if (icon) icon.className = "fas fa-pause";
      videoToggleBtn.setAttribute("aria-label", "Pause background video");
      videoToggleBtn.setAttribute("title", "Pause background video");
    }
  }

  if (videoToggleBtn) {
    updateVideoToggleUI();
    videoToggleBtn.addEventListener("click", () => {
      isVideoUserPaused = !isVideoUserPaused;
      updateVideoToggleUI();
      syncSlideVideos();
    });
  }

  function showSlide(index) {
    if (index < 0) {
      currentIndex = slides.length - 1;
    } else if (index >= slides.length) {
      currentIndex = 0;
    } else {
      currentIndex = index;
    }

    slides.forEach((slide, i) => {
      if (i === currentIndex) {
        slide.classList.add("active");
        slide.setAttribute("aria-hidden", "false");
      } else {
        slide.classList.remove("active");
        slide.setAttribute("aria-hidden", "true");
      }
    });

    dots.forEach((dot, i) => {
      if (i === currentIndex) {
        dot.classList.add("active");
        dot.setAttribute("aria-selected", "true");
      } else {
        dot.classList.remove("active");
        dot.setAttribute("aria-selected", "false");
      }
    });

    tabs.forEach((tab, i) => {
      if (i === currentIndex) {
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        if (window.innerWidth <= 768) {
          const tabsGrid = tab.closest(".hero-tabs-grid");
          if (tabsGrid) {
            const tabLeft = tab.offsetLeft;
            const tabWidth = tab.offsetWidth;
            const gridScroll = tabsGrid.scrollLeft;
            const gridWidth = tabsGrid.clientWidth;
            if (tabLeft < gridScroll || (tabLeft + tabWidth) > (gridScroll + gridWidth)) {
              tabsGrid.scrollTo({
                left: tabLeft - (gridWidth / 2) + (tabWidth / 2),
                behavior: "smooth"
              });
            }
          }
        }
      } else {
        tab.classList.remove("active");
        tab.setAttribute("aria-selected", "false");
      }
    });

    syncSlideVideos();
    resetTimer();
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  let lastProgressPaint = 0;
  function stepProgress(timestamp) {
    if (!startTime) startTime = timestamp - pausedElapsed;
    const elapsed = timestamp - startTime;
    const ratio = Math.min(1, elapsed / AUTO_PLAY_DELAY);

    // Throttle progress bar visual transform to ~20fps using GPU scaleX (zero layout reflow!)
    if (!lastProgressPaint || timestamp - lastProgressPaint >= 48 || ratio >= 1) {
      lastProgressPaint = timestamp;
      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      const activeTab = tabs[currentIndex];
      if (activeTab) {
        const line = activeTab.querySelector(".tab-progress-line");
        if (line) line.style.width = (ratio * 100).toFixed(1) + "%";
      }
    }

    if (elapsed >= AUTO_PLAY_DELAY) {
      nextSlide();
    } else if (!isPaused) {
      progressAnim = requestAnimationFrame(stepProgress);
    }
  }

  function resetTimer() {
    if (progressAnim) {
      cancelAnimationFrame(progressAnim);
      progressAnim = null;
    }
    lastProgressPaint = 0;
    if (progressBar) {
      progressBar.style.transform = "scaleX(0)";
    }
    tabs.forEach((tab) => {
      const line = tab.querySelector(".tab-progress-line");
      if (line) line.style.width = "0%";
    });
    startTime = null;
    pausedElapsed = 0;
    if (!isPaused) {
      progressAnim = requestAnimationFrame(stepProgress);
    }
  }

  function pauseTimer() {
    isPaused = true;
    if (progressAnim) {
      cancelAnimationFrame(progressAnim);
      progressAnim = null;
    }
    if (startTime) {
      pausedElapsed = performance.now() - startTime;
    }
  }

  function resumeTimer() {
    if (!isPaused) return;
    isPaused = false;
    startTime = performance.now() - pausedElapsed;
    progressAnim = requestAnimationFrame(stepProgress);
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      nextSlide();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      prevSlide();
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener("click", (e) => {
      const idx = parseInt(e.currentTarget.getAttribute("data-index"), 10);
      if (!isNaN(idx)) {
        showSlide(idx);
      }
    });
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      const idx = parseInt(e.currentTarget.getAttribute("data-index"), 10);
      if (!isNaN(idx)) {
        showSlide(idx);
      }
    });
  });

  // Pause on hover (desktop pointer devices only — never stall slideshow on mobile taps)
  const heroSection = slider.closest(".hero") || slider;
  const hasDesktopHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (hasDesktopHover) {
    heroSection.addEventListener("mouseenter", pauseTimer);
    heroSection.addEventListener("mouseleave", resumeTimer);
  }

  // Pause auto-play & videos when hero section is scrolled off-screen
  if ("IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isHeroInView = entry.isIntersecting;
          if (entry.isIntersecting) {
            resumeTimer();
          } else {
            pauseTimer();
          }
          syncSlideVideos();
        });
      },
      { threshold: 0.05 }
    );
    heroObserver.observe(heroSection);
  }

  document.addEventListener("visibilitychange", () => {
    syncSlideVideos();
  });

  // Touch Swipe support for mobile
  let touchStartX = 0;
  let touchEndX = 0;

  slider.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
      pauseTimer();
    },
    { passive: true }
  );

  slider.addEventListener(
    "touchend",
    (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diffX = touchStartX - touchEndX;
      if (Math.abs(diffX) > 40) {
        if (diffX > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
      } else {
        resumeTimer();
      }
    },
    { passive: true }
  );

  // Keyboard navigation when focused
  slider.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      prevSlide();
    } else if (e.key === "ArrowRight") {
      nextSlide();
    }
  });

  showSlide(0);

  // If preloader is active, start slider progression cleanly once the preloader dismisses
  const preloaderEl = document.getElementById("preloader");
  if (preloaderEl && !preloaderEl.classList.contains("hidden")) {
    pauseTimer();
    const checkPreloader = setInterval(() => {
      if (preloaderEl.classList.contains("hidden") || preloaderEl.style.display === "none") {
        clearInterval(checkPreloader);
        setTimeout(() => {
          resumeTimer();
        }, 150);
      }
    }, 100);
  }
}

/* ====================================================================
   HIGH-TECH KINETIC NODE MATRIX (IT PING-PONG BOUNCING SPHERES & NETWORK)
   ==================================================================== */
function initTechKineticCanvas() {
  // Skip ping-pong ball network when the executive Christmas background theme is active
  if (document.body.classList.contains("christmas-corporate")) return;
  const canvas = document.getElementById("tech-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let animationFrameId = null;
  let isVisible = true;
  let frameTick = 0;

  // Modern tech node palette (Dark fallback)
  const PALETTE_DEFAULT = [
    { r: 0, g: 229, b: 255 },
    { r: 15, g: 191, b: 123 },
    { r: 56, g: 239, b: 125 },
    { r: 56, g: 189, b: 248 }
  ];

  // Executive Corporate Light IT palette (Emerald, Sapphire Blue, Teal, Indigo)
  const PALETTE_CORPORATE_LIGHT = [
    { r: 5, g: 150, b: 105 },
    { r: 2, g: 132, b: 199 },
    { r: 13, g: 148, b: 136 },
    { r: 79, g: 70, b: 229 }
  ];

  function getActivePalette() {
    return document.body.classList.contains("corporate-light") ? PALETTE_CORPORATE_LIGHT : PALETTE_DEFAULT;
  }

  let particles = [];
  const mouse = { x: -9999, y: -9999, radius: 135, active: false };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getParticleCount() {
    if (width < 640) return 12;
    if (width < 1024) return 18;
    return 24;
  }

  class KineticNode {
    constructor(index) {
      this.index = index;
      this.init();
    }

    init() {
      // Three distinct professional IT visual archetypes:
      // "orb" (3D specular ping-pong ball), "ring" (orbital tech node), "dot" (micro signal packet)
      const roll = this.index % 5;
      if (roll === 0 || roll === 2) {
        this.kind = "orb";
        this.radius = Math.random() * 4.5 + 5.5; // 5.5px - 10px
      } else if (roll === 1) {
        this.kind = "ring";
        this.radius = Math.random() * 4.0 + 7.5; // 7.5px - 11.5px
      } else {
        this.kind = "dot";
        this.radius = Math.random() * 2.0 + 2.6; // 2.6px - 4.6px
      }

      this.x = Math.random() * (width - this.radius * 2) + this.radius;
      this.y = Math.random() * (height - this.radius * 2) + this.radius;

      // Crisp ping-pong velocity vector (constant smooth kinetic glide)
      const baseSpeed = this.kind === "dot" ? 1.05 : 0.72;
      const speed = Math.random() * 0.45 + baseSpeed;
      const angle = Math.random() * Math.PI * 2;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.maxSpeed = baseSpeed + 0.9;
      this.minSpeed = baseSpeed * 0.65;

      const palette = getActivePalette();
      this.color = palette[this.index % palette.length];
      this.pulse = Math.random() * Math.PI * 2;
      this.pulseSpeed = Math.random() * 0.025 + 0.015;
    }

    update() {
      this.pulse += this.pulseSpeed;

      // Elastic Ping-Pong Wall Collision
      if (this.x - this.radius <= 0) {
        this.x = this.radius;
        this.vx = Math.abs(this.vx);
      } else if (this.x + this.radius >= width) {
        this.x = width - this.radius;
        this.vx = -Math.abs(this.vx);
      }

      if (this.y - this.radius <= 0) {
        this.y = this.radius;
        this.vy = Math.abs(this.vy);
      } else if (this.y + this.radius >= height) {
        this.y = height - this.radius;
        this.vy = -Math.abs(this.vy);
      }

      // Gentle Cursor Ping-Pong Ricochet
      if (mouse.active) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const distSq = dx * dx + dy * dy;
        const rSq = mouse.radius * mouse.radius;
        if (distSq < rSq && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / mouse.radius) * 0.45;
          this.vx += (dx / dist) * force;
          this.vy += (dy / dist) * force;
        }
      }

      // Gently clamp velocity so balls stay smooth and never stall or race
      const curSpeed = Math.hypot(this.vx, this.vy);
      if (curSpeed > this.maxSpeed) {
        this.vx *= 0.96;
        this.vy *= 0.96;
      } else if (curSpeed < this.minSpeed && curSpeed > 0.001) {
        const boost = this.minSpeed / curSpeed;
        this.vx *= 1 + (boost - 1) * 0.05;
        this.vy *= 1 + (boost - 1) * 0.05;
      }

      this.x += this.vx;
      this.y += this.vy;
    }

    draw() {
      const c = this.color;
      const pulseFactor = 0.5 + 0.5 * Math.sin(this.pulse);

      if (this.kind === "orb") {
        // Subtle outer halo ring
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 3.5 + pulseFactor * 2.2, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${0.14 + pulseFactor * 0.08})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // 3D Glossy Ping-Pong Sphere with specular highlight
        const grad = ctx.createRadialGradient(
          this.x - this.radius * 0.32,
          this.y - this.radius * 0.32,
          this.radius * 0.12,
          this.x,
          this.y,
          this.radius
        );
        grad.addColorStop(0, `rgba(255, 255, 255, 0.95)`);
        grad.addColorStop(0.38, `rgba(${c.r}, ${c.g}, ${c.b}, 0.50)`);
        grad.addColorStop(1, `rgba(${c.r}, ${c.g}, ${c.b}, 0.24)`);

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, 0.36)`;
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (this.kind === "ring") {
        // Architectural Orbital Data Ring
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${0.28 + pulseFactor * 0.12})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Center Tech Core
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, 0.55)`;
        ctx.fill();
      } else {
        // Crisp Micro Signal Packet Dot
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${0.38 + pulseFactor * 0.18})`;
        ctx.fill();
      }
    }
  }

  function resolveElasticCollisions() {
    const len = particles.length;
    for (let i = 0; i < len; i++) {
      const p1 = particles[i];
      for (let j = i + 1; j < len; j++) {
        const p2 = particles[j];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const minDist = p1.radius + p2.radius + 3;
        const distSq = dx * dx + dy * dy;

        if (distSq > 0.01 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;

          // Separate overlap cleanly
          const overlap = (minDist - dist) * 0.5;
          p1.x -= nx * overlap;
          p1.y -= ny * overlap;
          p2.x += nx * overlap;
          p2.y += ny * overlap;

          // Elastic ping-pong velocity exchange along collision normal
          const dvx = p1.vx - p2.vx;
          const dvy = p1.vy - p2.vy;
          const dot = dvx * nx + dvy * ny;
          if (dot > 0) {
            p1.vx -= dot * nx;
            p1.vy -= dot * ny;
            p2.vx += dot * nx;
            p2.vy += dot * ny;
          }
        }
      }
    }
  }

  function spawnParticles() {
    const count = getParticleCount();
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(new KineticNode(i));
    }
  }
  window.refreshKineticPalette = spawnParticles;

  function drawConnections() {
    const maxDist = width < 768 ? 110 : 165;
    const maxDistSq = maxDist * maxDist;
    const len = particles.length;
    const isLight = document.body.classList.contains("corporate-light");

    for (let i = 0; i < len; i++) {
      const p1 = particles[i];
      for (let j = i + 1; j < len; j++) {
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < maxDistSq) {
          const dist = Math.sqrt(distSq);
          const ratio = 1 - dist / maxDist;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = isLight
            ? `rgba(2, 132, 199, ${(ratio * 0.22).toFixed(3)})`
            : `rgba(0, 229, 255, ${(ratio * 0.24).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Subtle gliding IT data pulse along active close links
          if ((i + j) % 4 === 0 && ratio > 0.35) {
            const t = ((frameTick * 0.012 + (i * 0.17 + j * 0.23)) % 1);
            const px = p1.x + (p2.x - p1.x) * t;
            const py = p1.y + (p2.y - p1.y) * t;
            ctx.beginPath();
            ctx.arc(px, py, 2.0, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(5, 150, 105, ${(ratio * 0.65).toFixed(3)})`;
            ctx.fill();
          }
        }
      }
    }
  }

  function loop() {
    if (!isVisible) return;
    frameTick++;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
    }
    resolveElasticCollisions();
    drawConnections();
    for (let i = 0; i < particles.length; i++) {
      particles[i].draw();
    }

    animationFrameId = requestAnimationFrame(loop);
  }

  window.addEventListener("resize", () => {
    resize();
    spawnParticles();
  }, { passive: true });

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  }, { passive: true });

  window.addEventListener("mouseleave", () => {
    mouse.active = false;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches[0]) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
      mouse.active = true;
    }
  }, { passive: true });

  window.addEventListener("touchend", () => {
    mouse.active = false;
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      isVisible = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    } else {
      isVisible = true;
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(loop);
    }
  });

  resize();
  spawnParticles();
  animationFrameId = requestAnimationFrame(loop);
}

/* ====================================================================
   GOOGLE REVIEWS SECTION (EASY GOOGLE BUSINESS PROFILE CONFIGURATION)
   ==================================================================== */
const GOOGLE_REVIEWS_CONFIG = {
  // Live Verified Google Business Profile — Axentra Tech Software Solution (Pannipitiya, Colombo)
  writeReviewUrl: "https://g.page/r/CeSD8cNM0FNWECE/review",
  mapsProfileUrl: "https://g.page/r/CeSD8cNM0FNWECE",
  averageRating: "5.0",
  reviews: [
    {
      author: "SM Nialani Samarakoon",
      initials: "SN",
      avatarClass: "greview-av-green",
      role: "Medical Director, Ayu Health Suite",
      rating: 5,
      tag: "Healthcare EMR & Clinic Portal",
      date: "Verified Client",
      text: "Working with Axentra Tech Software Solution on the Ayu Health Suite portal was a smooth experience. They understood our clinic workflows right away and built a reliable system. Automated WhatsApp alerts and digital patient records cut our check-in times by 70%."
    },
    {
      author: "DM Keerthi Upul Disanayake",
      initials: "DK",
      avatarClass: "greview-av-blue",
      role: "Owner, Am Reo Restaurant",
      rating: 5,
      tag: "Online Ordering & Reservations",
      date: "Verified Client",
      text: "Axentra Tech Software Solution delivered our custom online ordering and reservation platform ahead of schedule. The code quality is top-notch, reservation management is incredibly smooth, and their team provided clear updates throughout."
    }
  ]
};

function initGoogleReviews() {
  const grid = document.getElementById("greviews-grid");
  const writeBtn = document.getElementById("google-review-write-btn");
  const viewBtn = document.getElementById("google-review-view-btn");
  const scoreEl = document.getElementById("greviews-avg-score");
  const countEl = document.getElementById("greviews-count-label");

  if (!grid) return;

  if (writeBtn && GOOGLE_REVIEWS_CONFIG.writeReviewUrl) {
    writeBtn.href = GOOGLE_REVIEWS_CONFIG.writeReviewUrl;
  }
  if (viewBtn && GOOGLE_REVIEWS_CONFIG.mapsProfileUrl) {
    viewBtn.href = GOOGLE_REVIEWS_CONFIG.mapsProfileUrl;
  }
  if (scoreEl) {
    scoreEl.textContent = GOOGLE_REVIEWS_CONFIG.averageRating;
  }
  if (countEl) {
    const count = GOOGLE_REVIEWS_CONFIG.reviews.length;
    countEl.textContent = `5.0 Rating • ${count} Featured Verified Client Reviews`;
  }

  const googleMiniSvg = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>`;

  const reviewCardsHtml = GOOGLE_REVIEWS_CONFIG.reviews
    .map((rev) => {
      const stars = Array.from({ length: rev.rating || 5 })
        .map(() => `<i class="fas fa-star"></i>`)
        .join("");
      return `
        <article class="greview-card">
          <div class="greview-card-top">
            <div class="greview-author-wrap">
              <div class="greview-avatar ${rev.avatarClass}">${rev.initials}</div>
              <div class="greview-author-info">
                <h4>${rev.author} <i class="fas fa-circle-check greview-blue-check" title="Verified Client"></i></h4>
                <span>${rev.role}</span>
              </div>
            </div>
            <span class="greview-g-mini" title="Google Review">${googleMiniSvg}</span>
          </div>
          <div class="greview-rating-row">
            <div class="greviews-stars" aria-label="${rev.rating} out of 5 stars">${stars}</div>
            <span class="greview-date">${rev.date}</span>
          </div>
          <p class="greview-text">"${rev.text}"</p>
          <div class="greview-footer-tag">
            <i class="fas fa-code-branch"></i>
            <span>${rev.tag}</span>
          </div>
        </article>
      `;
    })
    .join("");

  // Interactive 3rd card inviting clients to leave a Google Review
  const inviteCardHtml = `
    <article class="greview-card greview-card--cta">
      <div class="greview-cta-icon">
        ${googleMiniSvg}
      </div>
      <h4>Worked With Axentra Tech Software Solution?</h4>
      <p>Your honest feedback helps Sri Lankan and global businesses discover reliable custom software engineering.</p>
      <div class="greview-cta-stars" aria-hidden="true">
        <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
      </div>
      <a
        href="${GOOGLE_REVIEWS_CONFIG.writeReviewUrl}"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-primary greview-card-btn"
      >
        <i class="fas fa-pen-to-square"></i>
        <span>Leave a Review on Google</span>
      </a>
    </article>
  `;

  grid.innerHTML = reviewCardsHtml + inviteCardHtml;
}

/* ====================================================================
   EXECUTIVE WINTER SNOWFALL & SUBTLE HOLIDAY SHIMMER ENGINE (SPRITE-CACHED)
   ==================================================================== */
function initCorporateChristmasSnow() {
  if (!document.body.classList.contains("christmas-corporate")) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("snow-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const toggleBtn = document.getElementById("christmasSnowToggle");
  let width = 0;
  let height = 0;
  let dpr = 1;
  let flakes = [];
  let rafId = null;
  let isVisible = !document.hidden;
  let isPaused = false;
  let isScrollingMobile = false;
  let scrollResumeTimer = null;
  let lastFrameTs = 0;
  let resizeTimer = null;

  function getTargetFrameMs() {
    return width < 768 ? 1000 / 20 : 1000 / 32; // Ultra-light 20fps on phones, smooth 32fps on desktop
  }

  window.addEventListener("scroll", () => {
    if (width >= 768) return;
    isScrollingMobile = true;
    clearTimeout(scrollResumeTimer);
    scrollResumeTimer = setTimeout(() => {
      isScrollingMobile = false;
      lastFrameTs = 0;
    }, 150);
  }, { passive: true });

  // Pre-render each ornament/snowflake type ONCE onto tiny offscreen sprites
  function makeSprite(size, drawFn) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const sctx = c.getContext("2d");
    drawFn(sctx, size * 0.5, size * 0.5, size * 0.38);
    return c;
  }

  const crystalSprite = makeSprite(36, (s, cx, cy, r) => {
    s.translate(cx, cy);
    s.strokeStyle = "rgba(14, 165, 233, 0.72)";
    s.lineWidth = 1.6;
    s.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      s.rotate(Math.PI / 3);
      s.beginPath();
      s.moveTo(0, 0);
      s.lineTo(0, -r);
      s.moveTo(0, -r * 0.58);
      s.lineTo(-r * 0.26, -r * 0.80);
      s.moveTo(0, -r * 0.58);
      s.lineTo(r * 0.26, -r * 0.80);
      s.stroke();
    }
    s.beginPath();
    s.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    s.fillStyle = "rgba(255, 255, 255, 0.95)";
    s.fill();
  });

  const sparkSprite = makeSprite(24, (s, cx, cy, r) => {
    s.translate(cx, cy);
    s.beginPath();
    s.moveTo(0, -r);
    s.quadraticCurveTo(r * 0.2, -r * 0.2, r, 0);
    s.quadraticCurveTo(r * 0.2, r * 0.2, 0, r);
    s.quadraticCurveTo(-r * 0.2, r * 0.2, -r, 0);
    s.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r);
    s.closePath();
    s.fillStyle = "rgba(217, 164, 32, 0.88)";
    s.fill();
  });

  const baubleSprites = [
    { r: 185, g: 28, b: 28 },
    { r: 5, g: 150, b: 105 },
    { r: 212, g: 160, b: 23 }
  ].map((col) =>
    makeSprite(32, (s, cx, cy, r) => {
      s.translate(cx, cy);
      s.fillStyle = "rgba(212, 160, 23, 0.95)";
      s.fillRect(-r * 0.28, -r - r * 0.26, r * 0.56, r * 0.30);
      const g = s.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      g.addColorStop(0.45, `rgba(${col.r}, ${col.g}, ${col.b}, 0.68)`);
      g.addColorStop(1, `rgba(${col.r}, ${col.g}, ${col.b}, 0.38)`);
      s.beginPath();
      s.arc(0, 0, r, 0, Math.PI * 2);
      s.fillStyle = g;
      s.fill();
      s.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, 0.58)`;
      s.lineWidth = 1.1;
      s.stroke();
    })
  );

  const orbSprite = makeSprite(20, (s, cx, cy, r) => {
    const g = s.createRadialGradient(cx, cy, 0, cx, cy, r * 1.25);
    g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    g.addColorStop(0.55, "rgba(186, 230, 253, 0.65)");
    g.addColorStop(1, "rgba(186, 230, 253, 0)");
    s.beginPath();
    s.arc(cx, cy, r * 1.25, 0, Math.PI * 2);
    s.fillStyle = g;
    s.fill();
  });

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = width < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getFlakeCount() {
    if (width < 768) return 11;
    if (width < 1024) return 26;
    return 40;
  }

  function createFlake(initialSpread) {
    const roll = Math.random();
    const kind =
      roll < 0.34
        ? "crystal"
        : roll < 0.52
        ? "spark"
        : roll < 0.64
        ? "bauble"
        : "orb";
    const size =
      kind === "crystal"
        ? Math.random() * 10 + 13
        : kind === "bauble"
        ? Math.random() * 6 + 12
        : kind === "spark"
        ? Math.random() * 5 + 8
        : Math.random() * 6 + 6;

    const sprite =
      kind === "crystal"
        ? crystalSprite
        : kind === "spark"
        ? sparkSprite
        : kind === "bauble"
        ? baubleSprites[Math.floor(Math.random() * baubleSprites.length)]
        : orbSprite;

    return {
      kind,
      sprite,
      x: Math.random() * width,
      y: initialSpread ? Math.random() * height : -size - Math.random() * 40,
      size,
      vy: (Math.random() * 0.52 + (kind === "bauble" ? 0.32 : kind === "crystal" ? 0.36 : 0.44)) * 60,
      swayAmp: (Math.random() * 0.55 + 0.22) * 60,
      swaySpeed: (Math.random() * 0.014 + 0.007) * 60,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.011 * 60,
      alpha: kind === "crystal" ? Math.random() * 0.30 + 0.45 : Math.random() * 0.28 + 0.42
    };
  }

  function spawnFlakes() {
    const count = getFlakeCount();
    flakes = [];
    for (let i = 0; i < count; i++) {
      flakes.push(createFlake(true));
    }
  }

  function loop(ts) {
    if (!isVisible || isPaused) return;
    rafId = requestAnimationFrame(loop);

    if (isScrollingMobile) return;
    if (lastFrameTs && ts - lastFrameTs < getTargetFrameMs()) return;
    const dt = lastFrameTs ? Math.min(0.08, (ts - lastFrameTs) / 1000) : 0.032;
    lastFrameTs = ts;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += f.swaySpeed * dt;
      f.rot += f.rotSpeed * dt;
      f.x += Math.sin(f.phase) * f.swayAmp * dt;
      f.y += f.vy * dt;

      if (f.y > height + f.size) {
        flakes[i] = createFlake(false);
        continue;
      }
      if (f.x < -f.size) f.x = width + f.size;
      if (f.x > width + f.size) f.x = -f.size;

      const half = f.size * 0.5;
      ctx.globalAlpha = f.alpha;
      if (f.kind === "crystal" || f.kind === "spark") {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(f.sprite, -half, -half, f.size, f.size);
        ctx.restore();
      } else {
        ctx.drawImage(f.sprite, f.x - half, f.y - half, f.size, f.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      isPaused = !isPaused;
      canvas.classList.toggle("is-paused", isPaused);
      toggleBtn.classList.toggle("is-paused", isPaused);
      toggleBtn.setAttribute("aria-label", isPaused ? "Enable winter snowfall" : "Pause winter snowfall");
      toggleBtn.setAttribute("title", isPaused ? "Enable winter snowfall" : "Pause winter snowfall");
      if (isPaused) {
        if (rafId) cancelAnimationFrame(rafId);
        ctx.clearRect(0, 0, width, height);
      } else if (isVisible) {
        lastFrameTs = 0;
        rafId = requestAnimationFrame(loop);
      }
    });
  }

  let prevWidth = window.innerWidth;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const wChanged = Math.abs(window.innerWidth - prevWidth) > 10;
      prevWidth = window.innerWidth;
      resize();
      if (wChanged) spawnFlakes();
    }, 160);
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      isVisible = false;
      if (rafId) cancelAnimationFrame(rafId);
    } else {
      isVisible = true;
      lastFrameTs = 0;
      if (!isPaused) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(loop);
      }
    }
  });

  resize();
  spawnFlakes();
  rafId = requestAnimationFrame(loop);
}

function initMarqueePerf() {
  const strip = document.querySelector(".marquee-strip");
  if (!strip || !("IntersectionObserver" in window)) return;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        strip.classList.toggle("is-offscreen", !entry.isIntersecting);
      });
    },
    { threshold: 0 }
  );
  obs.observe(strip);
}

document.addEventListener("DOMContentLoaded", () => {
  (initPreloader(),
    initTechKineticCanvas(),
    initCorporateChristmasSnow(),
    initMarqueePerf(),
    initNavbar(),
    initHamburger(),
    initParticles(),
    initAOS(),
    initCounters(),
    initTestimonialsSlider(),
    initGoogleReviews(),
    initPortfolioFilter(),
    initContactForm(),
    initNewsletterForm(),
    initBackToTop(),
    initMobileStickyBar(),
    initFooterYear(),
    initSmoothScroll(),
    initActiveNavOnScroll(),
    initTemplateLightbox(),
    initCaseStudyModal(),
    initQuickQuoteModal(),
    initChatbot(),
    initSocialSideDock(),
    initCookieConsent(),
    initShowcaseSlider());
});





