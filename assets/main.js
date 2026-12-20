(() => {
  // Theme initialization (respects saved choice, falls back to system preference)
  const THEME_KEY = "zheli-theme";
  const root = document.documentElement;

  const getPreferredTheme = () => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
  };

  applyTheme(getPreferredTheme());

  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
      themeToggle.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
    });
  }

  // Mobile menu toggle
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Copy email button
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = "lzhe@google.com";
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const temp = document.createElement("textarea");
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      const original = btn.innerHTML;
      btn.classList.add("copied");
      btn.textContent = "Copied!";
      window.setTimeout(() => {
        btn.classList.remove("copied");
        btn.innerHTML = original;
      }, 1800);
    });
  });

  // Image lightbox for Research diagrams
  const lightbox = document.getElementById("lightbox");
  if (lightbox) {
    const lbImg = document.getElementById("lightbox-img");
    const lbCaption = document.getElementById("lightbox-caption");
    const lbClose = document.getElementById("lightbox-close");

    const openLightbox = (src, alt) => {
      lbImg.src = src;
      lbImg.alt = alt || "";
      lbCaption.textContent = alt || "";
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
      lbClose?.focus();
    };

    const closeLightbox = () => {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    };

    document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        openLightbox(trigger.getAttribute("data-lightbox-src"), trigger.getAttribute("data-lightbox-alt"));
      });
    });

    lbClose?.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("open")) {
        closeLightbox();
      }
    });
  }

  // Interactive Publications search & filtering
  const pubSearch = document.getElementById("pub-search");
  const filterBtns = document.querySelectorAll("[data-filter]");
  const awardToggle = document.getElementById("award-filter");
  const pubGroups = document.querySelectorAll(".pub-group");
  const pubItems = document.querySelectorAll(".pub-item");
  const pubCount = document.getElementById("pub-count");
  const pubEmpty = document.getElementById("pub-empty");

  if (pubItems.length > 0) {
    let activeCategory = "all";
    let awardsOnly = false;
    const total = pubItems.length;

    const applyFilters = () => {
      const q = (pubSearch?.value || "").trim().toLowerCase();
      let visibleCount = 0;

      pubItems.forEach((item) => {
        const cat = item.getAttribute("data-category");
        const isAward = item.hasAttribute("data-award");
        const haystack = item.textContent.toLowerCase();

        const matchCat = activeCategory === "all" || cat === activeCategory;
        const matchAward = !awardsOnly || isAward;
        const matchQuery = !q || haystack.includes(q);
        const show = matchCat && matchAward && matchQuery;

        item.hidden = !show;
        if (show) visibleCount += 1;
      });

      pubGroups.forEach((group) => {
        const anyVisible = Array.from(group.querySelectorAll(".pub-item")).some((el) => !el.hidden);
        group.hidden = !anyVisible;
      });

      if (pubCount) {
        pubCount.textContent = `Showing ${visibleCount} of ${total} publications`;
      }
      if (pubEmpty) {
        pubEmpty.style.display = visibleCount === 0 ? "block" : "none";
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-filter") || "all";
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        applyFilters();
      });
    });

    if (awardToggle) {
      awardToggle.addEventListener("click", () => {
        awardsOnly = !awardsOnly;
        awardToggle.classList.toggle("active", awardsOnly);
        awardToggle.setAttribute("aria-pressed", String(awardsOnly));
        applyFilters();
      });
    }

    if (pubSearch) {
      pubSearch.addEventListener("input", applyFilters);
    }

    applyFilters();
  }
})();
