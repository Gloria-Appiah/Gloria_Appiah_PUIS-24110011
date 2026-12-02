/* ============================================================
   SRC SPORTS ACADEMY — MAIN JAVASCRIPT
   Handles: Navbar, Search, Hamburger, Captcha, Forms,
            Visitor Counter, Accordion, Tabs, Scroll-to-Top
   ============================================================ */

/* ── jQuery CDN check wrapper ── */
(function () {
  "use strict";

  /* ── VISITOR COUNTER ── */
  function initVisitorCounter() {
    const key = "srcsa_visits";
    const el = document.getElementById("visit-count");
    if (!el) return;

    try {
      let count = parseInt(localStorage.getItem(key) || "0", 10);
      count++;
      localStorage.setItem(key, String(count));
      el.textContent = count.toLocaleString();
    } catch (err) {
      console.warn("The local visit counter could not be updated.", err);
      el.textContent = "Unavailable";
    }
  }

  /* ── NAVBAR SCROLL ── */
  function initNavbar() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;
    window.addEventListener("scroll", function () {
      if (window.scrollY > 40) navbar.classList.add("scrolled");
      else navbar.classList.remove("scrolled");
    });

    /* active link */
    const links = document.querySelectorAll(".nav-links a, .mobile-nav a");
    const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    links.forEach(function (a) {
      const href = (a.getAttribute("href") || "").split("#")[0].split("?")[0];
      const target = (href.split("/").pop() || "index.html").toLowerCase();
      if (target === current) {
        a.classList.add("active");
        a.setAttribute("aria-current", "page");
      }
    });
  }

  /* ── HAMBURGER ── */
  function initHamburger() {
    const btn = document.getElementById("hamburger-btn") || document.getElementById("hamburger");
    const mobileNav = document.getElementById("mobile-nav");
    if (!btn || !mobileNav) return;

    function setOpen(isOpen) {
      btn.classList.toggle("open", isOpen);
      mobileNav.classList.toggle("open", isOpen);
      btn.setAttribute("aria-expanded", String(isOpen));
    }

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!mobileNav.classList.contains("open"));
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setOpen(false); });
    });

    document.addEventListener("click", function (e) {
      if (!mobileNav.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* ── SEARCH ── */
  const PAGES = [
    { title: "Home",           page: "index.html",          keywords: ["home", "welcome", "academy", "sports"] },
    { title: "About Us",       page: "about.html",          keywords: ["about", "mission", "vision", "values", "history"] },
    { title: "New Activities", page: "new-activities.html", keywords: ["wrestling", "taekwondo", "judo", "volleyball", "new", "martial arts"] },
    { title: "Events",         page: "events.html",         keywords: ["events", "schedule", "fixtures", "competition", "upcoming"] },
    { title: "Blog",           page: "blog.html",           keywords: ["blog", "news", "updates", "posts", "articles"] },
    { title: "Testing Report", page: "test-report.html",    keywords: ["test", "testing", "report", "validation", "accessibility"] },
    { title: "Register",       page: "register.html",       keywords: ["register", "sign up", "join", "subscription", "membership"] },
    { title: "Book Online",    page: "book.html",           keywords: ["book", "booking", "session", "training", "reserve"] },
    { title: "Contact",        page: "contact.html",        keywords: ["contact", "email", "phone", "location", "address"] },
  ];

  function pageHref(page) {
    const path = location.pathname.replace(/\\/g, "/").toLowerCase();
    const inPages = path.includes("/pages/");
    if (page === "index.html") return inPages ? "../index.html" : "index.html";
    return inPages ? page : "pages/" + page;
  }

  function initSearch() {
    const input    = document.getElementById("search-input");
    const dropdown = document.getElementById("search-results-dropdown") || document.getElementById("search-results");
    if (!input || !dropdown) return;

    function hideResults() {
      dropdown.classList.add("hidden");
      dropdown.classList.remove("visible");
      dropdown.innerHTML = "";
    }

    function showResults() {
      dropdown.classList.remove("hidden");
      dropdown.classList.add("visible");
    }

    input.addEventListener("input", function () {
      const q = input.value.trim().toLowerCase();
      hideResults();
      if (q.length < 1) return;

      const results = PAGES.filter(function (p) {
        return p.title.toLowerCase().includes(q) ||
               p.keywords.some(function (k) { return k.includes(q); });
      });

      if (results.length === 0) {
        dropdown.innerHTML = '<span class="search-result-item" aria-disabled="true">No results found</span>';
        showResults();
        return;
      }

      results.forEach(function (r) {
        const a = document.createElement("a");
        a.href = pageHref(r.page);
        a.className = "search-result-item";
        a.setAttribute("role", "option");
        a.textContent = r.title;
        dropdown.appendChild(a);
      });
      showResults();
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        const firstResult = dropdown.querySelector("a");
        if (firstResult) {
          e.preventDefault();
          window.location.href = firstResult.href;
        }
      }
      if (e.key === "Escape") hideResults();
    });

    const submitButton = document.getElementById("search-btn");
    if (submitButton) {
      submitButton.addEventListener("click", function () {
        const firstResult = dropdown.querySelector("a");
        if (firstResult) window.location.href = firstResult.href;
        else input.focus();
      });
    }

    document.addEventListener("click", function (e) {
      if (!input.contains(e.target) && !dropdown.contains(e.target)) {
        hideResults();
      }
    });
  }

  /* ── CAPTCHA ── */
  function generateCaptcha() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 5; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  function initCaptcha() {
    const challenges = document.querySelectorAll(".captcha-challenge");
    challenges.forEach(function (el) {
      el.dataset.code = generateCaptcha();
      el.textContent = el.dataset.code;
    });
    const refreshBtns = document.querySelectorAll(".captcha-refresh");
    refreshBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const challenge = btn.closest(".captcha-box").querySelector(".captcha-challenge");
        if (challenge) {
          challenge.dataset.code = generateCaptcha();
          challenge.textContent = challenge.dataset.code;
          const inp = btn.closest(".captcha-box").querySelector("input");
          if (inp) inp.value = "";
        }
      });
    });
  }

  function validateCaptcha(formEl) {
    const box = formEl.querySelector(".captcha-box");
    if (!box) return true;
    const challenge = box.querySelector(".captcha-challenge");
    const input     = box.querySelector("input");
    if (!challenge || !input) return true;
    return input.value.toUpperCase().trim() === challenge.dataset.code;
  }

  /* ── FORM VALIDATION ── */
  function validateField(input) {
    if (input.disabled || input.type === "button" || input.type === "submit") return true;

    if (input.type === "checkbox") {
      const validCheck = !input.required || input.checked;
      input.classList.toggle("error", !validCheck);
      return validCheck;
    }

    const val = input.value.trim();
    let valid = true;

    if (input.required && val === "") valid = false;
    if (input.type === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) valid = false;
    if (input.type === "tel" && val && !/^[\d\s\+\-\(\)]{7,15}$/.test(val)) valid = false;
    if (input.minLength && val.length < input.minLength && val !== "") valid = false;
    if (input.type === "date" && input.min && val && val < input.min) valid = false;

    if (valid) {
      input.classList.remove("error");
    } else {
      input.classList.add("error");
    }
    return valid;
  }

  function initForms() {
    const forms = document.querySelectorAll("form[data-validate]");
    forms.forEach(function (form) {
      const inputs = form.querySelectorAll("input, select, textarea");
      inputs.forEach(function (inp) {
        inp.addEventListener("blur", function () { validateField(inp); });
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        let allValid = true;
        inputs.forEach(function (inp) {
          if (!validateField(inp)) allValid = false;
        });

        const password = form.querySelector('input[name="password"]');
        const confirm = form.querySelector('input[name="confirm"]');
        if (password && confirm && password.value && confirm.value && password.value !== confirm.value) {
          confirm.classList.add("error");
          allValid = false;
        }

        if (!allValid) {
          showAlert(form, "error", "Please fill in all required fields correctly.");
          return;
        }

        if (!validateCaptcha(form)) {
          const captchaInp = form.querySelector(".captcha-box input");
          if (captchaInp) captchaInp.classList.add("error");
          showAlert(form, "error", "Incorrect CAPTCHA. Please try again.");
          initCaptcha();
          return;
        }

        const formType = form.dataset.formType;
        if (form.id === "forum-form") {
          saveForumPost(form);
        } else if (formType === "contact" || formType === "book") {
          const newsletterSelected = form.querySelector('input[name="newsletter"]:checked');
          let message = "This site has no message server configured. Review and send the email draft to submit your request.";
          if (newsletterSelected) message += " The draft will not subscribe you to the newsletter.";
          showAlert(form, "warning", message, {
            label: "Open email draft",
            href: createMailto(form, "sports@pentvars.edu.gh")
          });
        } else if (formType === "register") {
          let message = "Registration is not connected to a secure membership service. No account was created; connect a backend before accepting registrations.";
          if (form.querySelector('input[name="newsletter"]:checked')) message += " Your newsletter selection was not recorded.";
          if (form.querySelector('input[name="sms"]:checked')) message += " SMS alerts were not enabled.";
          showAlert(form, "warning", message);
        } else if (formType === "newsletter") {
          showAlert(form, "warning", "Newsletter signup is not connected to a mailing-list service. No subscription was created; configure a provider to enable signups.");
        } else {
          showAlert(form, "warning", "No submission service is configured, so your information was not sent.");
        }
      });
    });
  }

  function createMailto(form, recipient) {
    const fields = Array.from(new FormData(form).entries())
      .filter(function (entry) {
        return !["captcha", "password", "confirm", "medicalClear", "terms", "consent", "newsletter", "sms"].includes(entry[0]);
      })
      .map(function (entry) { return entry[0] + ": " + entry[1]; })
      .join("\n");
    const subject = form.dataset.formType === "book" ? "SRC Sports Academy booking request" : "SRC Sports Academy contact message";
    return "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(fields);
  }

  function saveForumPost(form) {
    const thread = document.getElementById("forum-thread");
    if (!thread) {
      showAlert(form, "error", "The forum thread is unavailable. Your question was not saved.");
      return;
    }

    const data = new FormData(form);
    const post = {
      name: String(data.get("name") || "").trim(),
      role: String(data.get("role") || "").trim(),
      sport: String(data.get("sport") || "").trim(),
      message: String(data.get("message") || "").trim(),
      createdAt: new Date().toISOString()
    };

    try {
      const saved = JSON.parse(localStorage.getItem("srcsa_forum_posts") || "[]");
      if (!Array.isArray(saved)) throw new Error("Stored forum data is not a list.");
      saved.push(post);
      localStorage.setItem("srcsa_forum_posts", JSON.stringify(saved));
    } catch (err) {
      console.error("The forum question could not be saved in this browser.", err);
      showAlert(form, "error", "Your question could not be saved in this browser. No post was created.");
      return;
    }

    appendForumPost(thread, post);
    form.reset();
    initCaptcha();
    showAlert(form, "warning", "Question saved on this browser only. It is not published or visible to other visitors.");
  }

  function initForum() {
    const thread = document.getElementById("forum-thread");
    if (!thread) return;

    try {
      const saved = JSON.parse(localStorage.getItem("srcsa_forum_posts") || "[]");
      if (!Array.isArray(saved)) throw new Error("Stored forum data is not a list.");
      saved.forEach(function (post) {
        if (post && typeof post.name === "string" && typeof post.message === "string") {
          appendForumPost(thread, post);
        }
      });
    } catch (err) {
      console.error("Previously saved forum questions could not be loaded.", err);
      const form = document.getElementById("forum-form");
      if (form) showAlert(form, "error", "Saved forum questions could not be loaded from this browser.");
    }
  }

  function appendForumPost(thread, post) {
    const article = document.createElement("article");
    article.className = "forum-post";

    const header = document.createElement("div");
    header.className = "forum-post-header";
    const avatar = document.createElement("div");
    avatar.className = "forum-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = post.name.charAt(0).toUpperCase();

    const metadata = document.createElement("div");
    const name = document.createElement("div");
    name.className = "name";
    name.textContent = post.name;
    const details = document.createElement("div");
    details.className = "meta";
    details.textContent = post.role + " · " + new Date(post.createdAt).toLocaleDateString();
    metadata.append(name, details);
    header.append(avatar, metadata);
    article.appendChild(header);

    if (post.sport) {
      const sport = document.createElement("p");
      sport.textContent = post.sport;
      article.appendChild(sport);
    }
    const message = document.createElement("p");
    message.textContent = post.message;
    article.appendChild(message);
    thread.appendChild(article);
  }

  function showAlert(form, type, msg, action) {
    const existing = form.querySelector(".alert");
    if (existing) existing.remove();
    const div = document.createElement("div");
    div.className = "alert alert-" + type;
    div.setAttribute("role", type === "error" ? "alert" : "status");
    div.textContent = msg + " ";
    if (action) {
      const link = document.createElement("a");
      link.href = action.href;
      link.textContent = action.label;
      div.appendChild(link);
    }
    form.insertBefore(div, form.firstChild);
  }

  /* ── ACCORDION ── */
  function initAccordion() {
    const headers = document.querySelectorAll(".accordion-header");
    headers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const item = btn.closest(".accordion-item");
        const isOpen = item.classList.contains("open");
        document.querySelectorAll(".accordion-item.open").forEach(function (i) {
          i.classList.remove("open");
          const openBtn = i.querySelector(".accordion-header");
          if (openBtn) openBtn.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        } else {
          btn.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* ── TABS ── */
  function initTabs() {
    const tabBtns = document.querySelectorAll(".tab-btn");
    document.querySelectorAll(".tab-pane").forEach(function (pane) {
      if (!pane.classList.contains("active")) pane.setAttribute("hidden", "");
    });

    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const group = btn.dataset.tabGroup || "default";
        const target = btn.dataset.tab;

        document.querySelectorAll('[data-tab-group="' + group + '"].tab-btn').forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        document.querySelectorAll('[data-tab-content="' + group + '"].tab-pane').forEach(function (p) {
          p.classList.remove("active");
          p.setAttribute("hidden", "");
        });

        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        const pane = document.getElementById(target);
        if (pane) {
          pane.classList.add("active");
          pane.removeAttribute("hidden");
        }
      });
    });
  }

  /* ── SCROLL TO TOP ── */
  function initScrollTop() {
    const btn = document.getElementById("scroll-top");
    if (!btn) return;
    window.addEventListener("scroll", function () {
      if (window.scrollY > 400) btn.classList.add("visible");
      else btn.classList.remove("visible");
    });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function initCheckboxCards() {
    document.querySelectorAll(".sport-check-item input").forEach(function (input) {
      const label = input.closest(".sport-check-item");
      if (!label) return;
      function sync() {
        label.classList.toggle("sport-selected", input.checked);
      }
      input.addEventListener("change", sync);
      sync();
    });
  }

  /* ── JQUERY ON-PAGE SEARCH ── */
  function initJQuerySearch() {
    if (typeof $ === "undefined") return;

    const filterInput = $("#content-filter");
    if (filterInput.length) {
      const blogCards = $("#blog-posts-grid .filterable-card");
      const pageButtons = $(".pagination .page-btn");
      const postsPerPage = 3;
      let currentPage = 1;

      function applyContentFilters() {
        const q = String(filterInput.val() || "").trim().toLowerCase();
        const category = $(".cat-btn.active").data("cat") || "all";
        const sport = $(".filter-btn.active").data("filter") || "all";
        let visible = 0;
        const matchingBlogCards = [];

        $(".filterable-card").each(function () {
          const card = $(this);
          const categories = String(card.data("cat") || "").split(/\s+/);
          const cardSport = String(card.data("sport") || "");
          const categoryMatch = category === "all" || categories.includes(category);
          const sportMatch = sport === "all" || cardSport === sport;
          const textMatch = card.text().toLowerCase().includes(q);
          const matches = categoryMatch && sportMatch && textMatch;
          if (matches) {
            visible++;
            if (blogCards.length && card.closest("#blog-posts-grid").length) {
              matchingBlogCards.push(card);
            } else {
              card.show();
            }
          } else {
            card.hide();
          }
        });

        if (blogCards.length) {
          const pageCount = Math.max(1, Math.ceil(matchingBlogCards.length / postsPerPage));
          currentPage = Math.min(currentPage, pageCount);
          blogCards.each(function () {
            const position = matchingBlogCards.findIndex(function (card) { return card[0] === this; }, this);
            $(this).toggle(position >= (currentPage - 1) * postsPerPage && position < currentPage * postsPerPage);
          });
          pageButtons.each(function () {
            const button = $(this);
            const pageValue = button.data("page");
            if (pageValue === "next") {
              button.toggle(pageCount > 1);
              button.prop("disabled", currentPage >= pageCount);
              return;
            }
            const page = Number(pageValue);
            const isCurrent = page === currentPage;
            button.toggle(page <= pageCount);
            button.toggleClass("active", isCurrent);
            if (isCurrent) button.attr("aria-current", "page");
            else button.removeAttr("aria-current");
          });
        }

        $("#no-results-msg").toggle(visible === 0);
      }

      filterInput.on("input", function () {
        currentPage = 1;
        applyContentFilters();
      });
      $(".cat-btn, .filter-btn").on("click", function () {
        const buttons = $(this).hasClass("cat-btn") ? $(".cat-btn") : $(".filter-btn");
        buttons.removeClass("active").attr("aria-pressed", "false");
        $(this).addClass("active").attr("aria-pressed", "true");
        currentPage = 1;
        applyContentFilters();
      });
      pageButtons.on("click", function () {
        const page = $(this).data("page");
        if (page === "next") currentPage++;
        else currentPage = Number(page);
        applyContentFilters();
      });
      applyContentFilters();
    }
  }

  /* ── INIT ALL ── */
  document.addEventListener("DOMContentLoaded", function () {
    initVisitorCounter();
    initNavbar();
    initHamburger();
    initSearch();
    initCaptcha();
    initForms();
    initAccordion();
    initTabs();
    initScrollTop();
    initCheckboxCards();
    initJQuerySearch();
    initForum();
  });
})();
