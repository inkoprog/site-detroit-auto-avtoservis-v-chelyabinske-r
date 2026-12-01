(() => {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  /* тема */
  var STORAGE_KEY = "detroit-auto-theme";
  var themeBtn = document.getElementById("theme-toggle");
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "light" ? "#f3f4f6" : "#111827");
    }
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        theme === "light" ? "Включить тёмную тему" : "Включить светлую тему"
      );
    }
  }

  var savedTheme = null;
  try {
    savedTheme = localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    savedTheme = null;
  }
  applyTheme(savedTheme === "light" ? "light" : "dark");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {
        /* хранилище недоступно */
      }
    });
  }

  /* меню */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    if (!burger || !nav) return;
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      setMenu(burger.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      var target = event.target;
      if (target && target.closest && target.closest("a")) {
        setMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        burger.focus();
      }
    });

    window.matchMedia("(min-width: 1024px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* появление секций */
  var revealItems = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* форма заявки */
  var form = document.getElementById("lead-form");
  var statusEl = document.getElementById("form-status");
  var MAIL_TO = "s.abduvaleev@gmail.com";

  function setError(fieldId, message) {
    var input = document.getElementById(fieldId);
    var err = document.getElementById(fieldId + "-err");
    if (!input || !err) return;
    err.textContent = message;
    input.parentElement.classList.toggle("has-error", Boolean(message));
    if (message) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", fieldId + "-err");
    } else {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = form.elements["name"].value.trim();
      var phone = form.elements["phone"].value.trim();
      var car = form.elements["car"].value.trim();
      var digits = phone.replace(/\D/g, "");
      var valid = true;

      setError("f-name", "");
      setError("f-phone", "");
      if (statusEl) statusEl.textContent = "";

      if (name.length < 2) {
        setError("f-name", "Укажите имя, чтобы мы знали, как к вам обратиться.");
        valid = false;
      }
      if (digits.length < 10 || digits.length > 12) {
        setError("f-phone", "Введите номер телефона, например +7 900 000-00-00.");
        valid = false;
      }

      if (!valid) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var subject = "Заявка с сайта Detroit Auto";
      var body =
        "Имя: " + name + "\n" +
        "Телефон: " + phone + "\n" +
        "Автомобиль и проблема: " + (car || "не указано");

      var href =
        "mailto:" + MAIL_TO +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      if (statusEl) {
        statusEl.textContent =
          "Открываем почтовую программу с готовым письмом. Если она не открылась, позвоните: 8 902 860-83-33.";
      }
      window.location.href = href;
    });

    form.addEventListener("input", function (event) {
      var target = event.target;
      if (target && target.id === "f-name") setError("f-name", "");
      if (target && target.id === "f-phone") setError("f-phone", "");
    });
  }

  /* просмотр фото */
  var items = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lbCap = document.getElementById("lb-cap");
  var lbClose = document.getElementById("lb-close");
  var lbPrev = document.getElementById("lb-prev");
  var lbNext = document.getElementById("lb-next");
  var current = -1;
  var lastFocus = null;

  function show(index) {
    if (!lightbox || !items.length) return;
    current = (index + items.length) % items.length;
    var img = items[current].querySelector("img");
    var fig = items[current].closest("figure");
    var cap = fig ? fig.querySelector("figcaption") : null;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : "";
  }

  function openBox(index) {
    if (!lightbox) return;
    lastFocus = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeBox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lbImg.src = "";
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (lightbox) {
    items.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        openBox(i);
      });
    });

    lbClose.addEventListener("click", closeBox);
    lbPrev.addEventListener("click", function () {
      show(current - 1);
    });
    lbNext.addEventListener("click", function () {
      show(current + 1);
    });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeBox();
    });

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") {
        closeBox();
      } else if (event.key === "ArrowLeft") {
        show(current - 1);
      } else if (event.key === "ArrowRight") {
        show(current + 1);
      } else if (event.key === "Tab") {
        var focusables = [lbClose, lbPrev, lbNext];
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* год в подвале */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
