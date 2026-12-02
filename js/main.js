/**
 * MBA Portfolio Interactive Controller (Warm Editorial Edition)
 */
(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const $ = (sel) => document.querySelector(sel);

  let currentRotation = 0;
  let activeExpIndex = 0;
  let expPaused = false;
  let expTimer = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initTheme() {
    const saved = localStorage.getItem("mba_portfolio_theme");
    if (saved === "dark") {
      document.body.classList.add("dark-mode");
      $("#themeIcon").textContent = "☀";
    }
    $("#themeToggleBtn").addEventListener("click", () => {
      const isDark = document.body.classList.toggle("dark-mode");
      $("#themeIcon").textContent = isDark ? "☀" : "🌙";
      localStorage.setItem("mba_portfolio_theme", isDark ? "dark" : "light");
    });
  }

  function hydrateHeroAndContact() {
    const { profile } = data;
    $("#navMonogram").textContent = profile.monogram;
    $("#navName").textContent = `${profile.firstName} ${profile.lastName}`;
    $("#heroFirstName").textContent = profile.firstName;
    $("#heroLastName").textContent = profile.lastName;
    $("#heroTagline").textContent = profile.tagline;
    $("#heroSummary").textContent = profile.summary;
    $("#heroFloatingBadge").textContent = profile.floatingBadge;

    const portrait = $("#heroPortrait");
    portrait.src = profile.portrait;
    portrait.alt = `Portrait of ${profile.firstName} ${profile.lastName}`;

    $("#heroDomainPills").innerHTML = profile.badges
      .map((b) => `<span class="domain-pill ${escapeHtml(b.tone)}">${escapeHtml(b.label)}</span>`)
      .join("");

    $("#contactEmailText").textContent = profile.email;
    $("#contactEmailTile").href = `mailto:${profile.email}`;
    $("#contactLinkedinText").textContent = profile.linkedinHandle;
    $("#contactLinkedinTile").href = profile.linkedin;
    $("#contactLocationText").textContent = profile.location;
  }

  function renderAboutAndAcademics() {
    $("#aboutParagraphs").innerHTML = data.about.paragraphs
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");

    $("#aboutPillarsGrid").innerHTML = data.about.pillars
      .map(
        (pil) => `
        <div class="mini-pillar">
          <span class="mini-pillar-icon">${escapeHtml(pil.icon)}</span>
          <strong>${escapeHtml(pil.title)}</strong>
          <span>${escapeHtml(pil.detail)}</span>
        </div>
      `
      )
      .join("");

    $("#academicTimeline").innerHTML = data.academicJourney
      .map(
        (ed) => `
        <div class="edu-node">
          <div class="edu-node-top">
            <span class="edu-period">${escapeHtml(ed.period)}</span>
            <span class="edu-badge">${escapeHtml(ed.badge)}</span>
          </div>
          <h4>${escapeHtml(ed.degree)}</h4>
          <p class="edu-inst">${escapeHtml(ed.institution)}</p>
          <p class="edu-summary">${escapeHtml(ed.summary)}</p>
          ${
            ed.certId
              ? `<button type="button" class="inline-proof-btn open-cert-btn" data-cert-id="${escapeHtml(
                  ed.certId
                )}">View Certificate →</button>`
              : ""
          }
        </div>
      `
      )
      .join("");
  }

  function renderHighlights() {
    $("#highlightsStack").innerHTML = data.highlights
      .map(
        (h) => `
        <article class="highlight-item">
          <span class="issuer-sq ${escapeHtml(h.badgeTone)}">${escapeHtml(h.badge)}</span>
          <div class="highlight-body">
            <div class="highlight-head">
              <h4>${escapeHtml(h.title)}</h4>
              <span class="highlight-date">${escapeHtml(h.date)}</span>
            </div>
            <p>${escapeHtml(h.context)}</p>
            <button type="button" class="inline-proof-btn open-cert-btn" data-cert-id="${escapeHtml(h.certId)}">
              ${escapeHtml(h.cta)}
            </button>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderCertificateVault(filter = "All") {
    const list =
      filter === "All"
        ? data.certificates
        : data.certificates.filter((c) => c.category === filter);

    $("#certCountPill").textContent = `${list.length} Verified`;

    $("#certVault").innerHTML = list
      .map(
        (c) => `
        <div class="cert-row">
          <span class="issuer-sq ${escapeHtml(c.badgeTone)}">${escapeHtml(c.badge)}</span>
          <div class="cert-row-info">
            <h4>${escapeHtml(c.title)}</h4>
            <div class="cert-row-meta">
              <span>${escapeHtml(c.issuer)}</span>
              <span>· ${escapeHtml(c.date)}</span>
              <span>· ${escapeHtml(c.duration)}</span>
              <span class="cert-id-chip">ID: ${escapeHtml(c.credentialId)}</span>
            </div>
          </div>
          <button
            type="button"
            class="eye-btn open-cert-btn"
            data-cert-id="${escapeHtml(c.id)}"
            aria-label="Preview ${escapeHtml(c.title)}"
            title="Preview Certificate"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </button>
        </div>
      `
      )
      .join("");
  }

  function renderExperienceSlide(index) {
    activeExpIndex = (index + data.experience.length) % data.experience.length;
    const item = data.experience[activeExpIndex];

    const monogram = item.organization
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();

    $("#expVisual").innerHTML = `
      <div class="exp-graphic-badge">${escapeHtml(monogram)}</div>
      <span class="domain-tag-pill">Domain: ${escapeHtml(item.domain)}</span>
    `;

    $("#expDetail").innerHTML = `
      <div class="exp-top-row">
        <span class="exp-period-pill">${escapeHtml(item.period)}</span>
        <button type="button" class="btn-pill btn-outline btn-sm open-cert-btn" data-cert-id="${escapeHtml(
          item.certId
        )}">
          ${escapeHtml(item.certLabel)}
        </button>
      </div>
      <h3>${escapeHtml(item.organization)}</h3>
      <p class="exp-role-line">${escapeHtml(item.role)} · ${escapeHtml(item.location)}</p>
      <div class="exp-overview-box">
        <strong>Overview:</strong> ${escapeHtml(item.overview)}
      </div>
      <ul class="exp-bullets">
        ${item.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
      </ul>
    `;

    $("#expDots").innerHTML = data.experience
      .map(
        (_, i) => `
        <button
          type="button"
          class="carousel-dot ${i === activeExpIndex ? "active" : ""}"
          data-slide="${i}"
          aria-label="Show experience slide ${i + 1}"
          aria-selected="${i === activeExpIndex}"
        ></button>
      `
      )
      .join("");
  }

  function startExpCarousel() {
    clearInterval(expTimer);
    expTimer = setInterval(() => {
      if (!expPaused) renderExperienceSlide(activeExpIndex + 1);
    }, 6000);
  }

  function renderProjects() {
    $("#projectsTrack").innerHTML = data.projects
      .map(
        (p) => `
        <article class="project-card">
          <div class="project-banner ${escapeHtml(p.tint)}">
            <span>${escapeHtml(p.diagramTag)}</span>
            <span>★ Verified</span>
          </div>
          <div class="project-body">
            <div>
              <span class="project-eyebrow">${escapeHtml(p.eyebrow)}</span>
              <h3>${escapeHtml(p.title)}</h3>
              <ul class="project-bullets">
                ${p.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
              </ul>
            </div>
            <div class="project-footer">
              <div class="skill-chip-row">
                ${p.skills.map((s) => `<span>${escapeHtml(s)}</span>`).join("")}
              </div>
              <button type="button" class="inline-proof-btn open-cert-btn" data-cert-id="${escapeHtml(
                p.linkedCertId
              )}">
                Proof →
              </button>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderSkillsAccordion(activeIdx = 0) {
    $("#skillsAccordion").innerHTML = data.skillsDomains
      .map(
        (dom, idx) => `
        <div
          class="skill-panel ${idx === activeIdx ? "active" : ""}"
          data-skill-idx="${idx}"
          style="--panel-accent: ${escapeHtml(dom.accent)};"
          role="button"
          tabindex="0"
          aria-expanded="${idx === activeIdx}"
        >
          <div class="skill-panel-collapsed">
            <span class="skill-count-sq">${dom.items.length}</span>
            <span class="skill-vertical-title">${escapeHtml(dom.title)}</span>
            <span aria-hidden="true">›</span>
          </div>
          <div class="skill-panel-expanded">
            <div class="skill-expanded-head">
              <h3>${escapeHtml(dom.title)}</h3>
              <span class="count-pill">${dom.items.length} Competencies</span>
            </div>
            <p class="skill-expanded-desc">${escapeHtml(dom.description)}</p>
            <div class="skill-tiles-grid">
              ${dom.items
                .map(
                  (it) => `
                <div class="skill-tile">
                  <strong>${escapeHtml(it.name)}</strong>
                  <span>${escapeHtml(it.level)}</span>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        </div>
      `
      )
      .join("");
  }

  function openCertModal(certId) {
    const cert = data.certificates.find((c) => c.id === certId);
    if (!cert) return;

    currentRotation = cert.rotateHint || 0;
    const modal = $("#certModal");
    $("#certModalEyebrow").textContent = `${cert.issuer} · ${cert.date}`;
    $("#certModalTitle").textContent = cert.title;

    $("#certModalMeta").innerHTML = `
      <span><strong>Recipient:</strong> ${escapeHtml(cert.recipient)}</span>
      <span><strong>Outcome / Duration:</strong> ${escapeHtml(cert.duration)}</span>
      <span><strong>Credential / Ref:</strong> <code>${escapeHtml(cert.credentialId)}</code></span>
    `;

    const img = $("#certModalImg");
    img.src = encodeURI(cert.image);
    img.alt = `${cert.title} certificate awarded to ${cert.recipient}`;
    img.style.transform = `rotate(${currentRotation}deg)`;

    const encodedUrl = encodeURI(cert.image);
    $("#openCertTabLink").href = encodedUrl;
    $("#downloadCertLink").href = encodedUrl;
    $("#downloadCertLink").setAttribute("download", `${cert.id}.jpeg`);

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $("#closeCertModal").focus();
  }

  function closeCertModal() {
    const modal = $("#certModal");
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderResumeSheet() {
    const { profile, academicJourney, experience, certificates } = data;
    const eyList = certificates
      .filter((c) => c.category === "EY")
      .map((c) => c.title)
      .join(" · ");

    $("#resumeSheet").innerHTML = `
      <div class="resume-top">
        <div>
          <h1>${escapeHtml(profile.firstName)} ${escapeHtml(profile.lastName)}</h1>
          <p>${escapeHtml(profile.credentials)} — ${escapeHtml(profile.tagline)}</p>
        </div>
        <div class="resume-contact-line">
          <div>${escapeHtml(profile.location)}</div>
          <div>${escapeHtml(profile.email)}</div>
          <div>${escapeHtml(profile.linkedinHandle)}</div>
        </div>
      </div>

      <div class="resume-section">
        <h3>Executive Profile</h3>
        <p style="margin:0;">${escapeHtml(profile.summary)}</p>
      </div>

      <div class="resume-section">
        <h3>Education &amp; Academic Distinctions</h3>
        ${academicJourney
          .map(
            (ed) => `
          <div class="resume-entry">
            <div class="resume-entry-head">
              <span>${escapeHtml(ed.degree)}</span>
              <span>${escapeHtml(ed.period)}</span>
            </div>
            <div class="resume-entry-sub">
              <span>${escapeHtml(ed.institution)}</span>
              <span>${escapeHtml(ed.badge)}</span>
            </div>
            <p style="margin:0.15rem 0 0;">${escapeHtml(ed.summary)}</p>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="resume-section">
        <h3>Leadership, Training &amp; National Credentials</h3>
        ${experience
          .map(
            (ex) => `
          <div class="resume-entry">
            <div class="resume-entry-head">
              <span>${escapeHtml(ex.organization)}</span>
              <span>${escapeHtml(ex.period)}</span>
            </div>
            <div class="resume-entry-sub">
              <span>${escapeHtml(ex.role)}</span>
              <span>${escapeHtml(ex.location)}</span>
            </div>
            <ul>
              ${ex.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
            </ul>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="resume-section" style="margin-bottom:0;">
        <h3>Verified EY Certifications (12 Programs · 24 Hours · Nov 2026)</h3>
        <p style="margin:0;">${escapeHtml(eyList)}</p>
      </div>
    `;
  }

  function openResumeModal() {
    renderResumeSheet();
    const modal = $("#resumeModal");
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $("#printResumeBtn").focus();
  }

  function closeResumeModal() {
    const modal = $("#resumeModal");
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function bindEvents() {
    // Certificate filter chips
    $("#certFilterBar").addEventListener("click", (e) => {
      const btn = e.target.closest(".mini-filter");
      if (!btn) return;
      document.querySelectorAll(".mini-filter").forEach((c) => {
        c.classList.remove("active");
        c.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderCertificateVault(btn.dataset.filter);
    });

    // Global delegation for opening certificates
    document.addEventListener("click", (e) => {
      const certBtn = e.target.closest(".open-cert-btn");
      if (certBtn) {
        openCertModal(certBtn.dataset.certId);
      }
    });

    // Rotate inside certificate modal
    $("#rotateCertBtn").addEventListener("click", () => {
      currentRotation = (currentRotation + 90) % 360;
      $("#certModalImg").style.transform = `rotate(${currentRotation}deg)`;
    });

    $("#closeCertModal").addEventListener("click", closeCertModal);
    $("#closeCertModalFooter").addEventListener("click", closeCertModal);
    $("#certModal").addEventListener("click", (e) => {
      if (e.target.id === "certModal") closeCertModal();
    });

    // Resume modal triggers
    ["#openResumeBtn", "#heroResumeBtn", "#mobileResumeBtn"].forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener("click", openResumeModal);
    });
    $("#closeResumeModal").addEventListener("click", closeResumeModal);
    $("#printResumeBtn").addEventListener("click", () => window.print());
    $("#resumeModal").addEventListener("click", (e) => {
      if (e.target.id === "resumeModal") closeResumeModal();
    });

    // Escape closes modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!$("#certModal").hidden) closeCertModal();
        if (!$("#resumeModal").hidden) closeResumeModal();
      }
    });

    // Experience carousel dots & pause
    $("#expDots").addEventListener("click", (e) => {
      const dot = e.target.closest(".carousel-dot");
      if (!dot) return;
      renderExperienceSlide(Number(dot.dataset.slide));
    });
    $("#expPauseBtn").addEventListener("click", () => {
      expPaused = !expPaused;
      $("#expPauseBtn").textContent = expPaused ? "▶" : "❚❚";
    });

    // Projects horizontal track scroll & progress bar
    const track = $("#projectsTrack");
    const updateTrackBar = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      const pct = maxScroll > 0 ? 25 + (track.scrollLeft / maxScroll) * 75 : 100;
      $("#projProgressFill").style.width = `${Math.min(100, pct)}%`;
    };
    track.addEventListener("scroll", updateTrackBar);
    $("#projPrevBtn").addEventListener("click", () => {
      track.scrollBy({ left: -380, behavior: "smooth" });
    });
    $("#projNextBtn").addEventListener("click", () => {
      track.scrollBy({ left: 380, behavior: "smooth" });
    });

    // Skills accordion switching
    $("#skillsAccordion").addEventListener("click", (e) => {
      const panel = e.target.closest(".skill-panel");
      if (!panel || panel.classList.contains("active")) return;
      renderSkillsAccordion(Number(panel.dataset.skillIdx));
    });
    $("#skillsAccordion").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const panel = e.target.closest(".skill-panel");
        if (panel && !panel.classList.contains("active")) {
          e.preventDefault();
          renderSkillsAccordion(Number(panel.dataset.skillIdx));
        }
      }
    });

    // Mobile drawer
    const mobileBtn = $("#mobileMenuBtn");
    const mobileNav = $("#mobileNav");
    mobileBtn.addEventListener("click", () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      mobileBtn.setAttribute("aria-expanded", String(!isOpen));
    });
    mobileNav.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        mobileNav.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });

    // Copy email
    $("#copyEmailBtn").addEventListener("click", async () => {
      const lbl = $("#copyEmailLabel");
      try {
        await navigator.clipboard.writeText(data.profile.email);
        lbl.textContent = "Email Copied!";
        setTimeout(() => {
          lbl.textContent = "Copy Email Address";
        }, 1800);
      } catch {
        lbl.textContent = data.profile.email;
      }
    });

    // Contact form
    $("#contactForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#senderName").value.trim();
      const email = $("#senderEmail").value.trim();
      const msg = $("#senderMessage").value.trim();
      const feedback = $("#formFeedback");

      if (!name || !email || !email.includes("@") || !msg) {
        feedback.textContent = "Please fill in your name, a valid email, and a short message.";
        feedback.className = "form-feedback error";
        return;
      }

      feedback.textContent = `Thank you, ${name}. Your inquiry for ${data.profile.firstName} ${data.profile.lastName} has been prepared.`;
      feedback.className = "form-feedback success";
      e.target.reset();
    });

    // Scroll-spy nav highlighting
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => observer.observe(sec));
    }
  }

  function init() {
    initTheme();
    hydrateHeroAndContact();
    renderAboutAndAcademics();
    renderHighlights();
    renderCertificateVault("All");
    renderExperienceSlide(0);
    startExpCarousel();
    renderProjects();
    renderSkillsAccordion(0);
    bindEvents();
  }

  init();
})();
