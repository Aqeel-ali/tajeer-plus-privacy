/* ═══════════════════════════════════════════════════════════════════════════
   تأجير بلص (Tajeer Plus) — تفاعلات الموقع الرسمي وسياسة الخصوصية
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  const THEME_KEY = "tajeer_site_theme";
  const root = document.documentElement;
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  // 1. إدارة الوضع الليلي / النهاري مع حفظ التفضيل
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي"
      );
      toggleBtn.setAttribute(
        "title",
        theme === "dark" ? "الوضع النهاري" : "الوضع الليلي"
      );
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme || (mediaQuery.matches ? "dark" : "light"));

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  mediaQuery.addEventListener("change", (e) => {
    if (!localStorage.getItem(THEME_KEY)) {
      applyTheme(e.matches ? "dark" : "light");
    }
  });

  // 2. قائمة الهاتف
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  // 3. شريط التقدم + ظل الرأس + زر العودة للأعلى
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("readingProgress");
  const backToTop = document.getElementById("backToTop");

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 16);
    if (backToTop) backToTop.classList.toggle("show", y > 360);

    if (progressBar) {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 4. أنميشن الظهور التدريجي عند التمرير
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx % 4, 3) * 70}ms`;
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach((el) => el.classList.add("visible"));
  }

  // 5. تتبّع القسم النشط في فهرس المحتويات (TOC)
  const tocLinks = Array.from(document.querySelectorAll(".toc-link"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    const sections = tocLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    const tocObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            tocLinks.forEach((l) =>
              l.classList.toggle("active", l.getAttribute("href") === id)
            );
          }
        });
      },
      { rootMargin: "-22% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((sec) => tocObserver.observe(sec));
  }

  // 6. إشعار النسخ السريع (Toast)
  function showToast(message) {
    let toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast("تم النسخ: " + value);
      } catch {
        showToast(value);
      }
    });
  });

  // 7. زر الطباعة / حفظ PDF
  document.querySelectorAll("[data-print]").forEach((btn) => {
    btn.addEventListener("click", () => window.print());
  });

  // 8. تحديث سنة حقوق النشر تلقائياً
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
