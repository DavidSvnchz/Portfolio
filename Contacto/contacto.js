/* =========================================================
   PORTFOLIO DAVID — Contacto/contacto.js
   JavaScript puro, sin librerías externas
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const header      = document.getElementById("header");
  const navToggle   = document.getElementById("navToggle");
  const navMenu     = document.getElementById("navMenu");
  const navLinks    = document.querySelectorAll(".nav__link");
  const progressBar = document.getElementById("scrollProgress");
  const toTop       = document.getElementById("toTop");
  const toast       = document.getElementById("toast");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover     = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Año en el footer ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Menú hamburguesa ---------- */
  function closeMenu() {
    navMenu.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("menu-open");
  }

  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    document.body.classList.toggle("menu-open", isOpen);
  });

  navLinks.forEach(link => link.addEventListener("click", closeMenu));

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });

  /* ---------- Scroll: header, barra de progreso y botón arriba ---------- */
  let ticking = false;
  function onScroll() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle("scrolled", scrollY > 30);
    progressBar.style.width = `${maxScroll > 0 ? (scrollY / maxScroll) * 100 : 0}%`;
    toTop.classList.toggle("show", scrollY > 400);
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Animaciones al hacer scroll (reveal) ---------- */
  document.querySelectorAll(".contact-info .reveal").forEach((el, i) => {
    el.style.setProperty("--delay", `${0.15 + i * 0.12}s`);
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  /* ---------- Efecto 3D (tilt) en tarjetas ---------- */
  if (canHover && !reduceMotion) {
    document.querySelectorAll(".tilt").forEach(card => {
      const MAX = 8; // grados máximos de inclinación

      card.addEventListener("mousemove", e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * MAX * 2;
        const rotateX = (0.5 - y) * MAX * 2;

        card.style.transition = "transform .1s ease-out";
        card.style.transform =
          `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transition = "transform .6s cubic-bezier(.22, 1, .36, 1)";
        card.style.transform = "";
      });
    });
  }

  /* ---------- Parallax suave de los blobs ---------- */
  const blobs = document.querySelectorAll(".hero__blob");
  if (canHover && !reduceMotion) {
    document.querySelector(".contact-hero").addEventListener("mousemove", e => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      blobs.forEach((blob, i) => {
        const depth = (i + 1) * 18;
        blob.style.translate = `${x * depth}px ${y * depth}px`;
      });
    });
  }

  /* ---------- Toast (notificación) ---------- */
  let toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
  }

  /* ---------- Formulario ---------- */
  const form     = document.getElementById("contactForm");
  const mensaje  = document.getElementById("mensaje");
  const counter  = document.getElementById("counter");
  const submit   = form.querySelector(".contact-form__submit");
  const MAX_CHARS = Number(mensaje.getAttribute("maxlength"));
  const EMAIL_RE  = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Reglas de validación por campo: devuelven el mensaje de error o "" si es válido
  const rules = {
    nombre:  v => v.length < 2 ? "Escribe tu nombre (mínimo 2 caracteres)." : "",
    email:   v => !v ? "Necesito tu correo para poder responderte."
                 : !EMAIL_RE.test(v) ? "Ese correo no parece válido." : "",
    asunto:  v => !v ? "Elige un asunto." : "",
    mensaje: v => v.length < 10 ? "Cuéntame un poco más (mínimo 10 caracteres)." : ""
  };

  function validateField(input) {
    const field = input.closest(".field");
    const error = rules[input.name](input.value.trim());
    field.querySelector(".field__error").textContent = error;
    field.classList.toggle("invalid", Boolean(error));
    field.classList.toggle("valid", !error);
    input.setAttribute("aria-invalid", String(Boolean(error)));
    return !error;
  }

  Object.keys(rules).forEach(name => {
    const input = form.elements[name];
    // Valida al salir del campo y, si ya tenía error, mientras se corrige
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("invalid")) validateField(input);
    });
    input.addEventListener("change", () => validateField(input));
  });

  function updateCounter() {
    const length = mensaje.value.length;
    counter.textContent = `${length} / ${MAX_CHARS}`;
    counter.classList.toggle("limit", length >= MAX_CHARS * 0.9);
  }
  mensaje.addEventListener("input", updateCounter);
  updateCounter();

  form.addEventListener("submit", async e => {
    e.preventDefault();

    const inputs = Object.keys(rules).map(name => form.elements[name]);
    // Se validan todos (sin cortocircuito) para mostrar todos los errores a la vez
    const allValid = inputs.map(validateField).every(Boolean);

    if (!allValid) {
      inputs.find(input => input.getAttribute("aria-invalid") === "true").focus();
      showToast("⚠️ Revisa los campos marcados antes de enviar.");
      return;
    }

    const data = new FormData(form);
    // Asunto del correo que llega desde Formspree
    data.append("_subject", `[Portfolio] ${form.elements.asunto.value} — ${form.elements.nombre.value.trim()}`);

    const submitText = submit.firstChild.textContent;
    submit.disabled = true;
    submit.firstChild.textContent = "Enviando… ";

    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: data,
        headers: { Accept: "application/json" }
      });
      if (!response.ok) throw new Error(`Formspree respondió ${response.status}`);

      submit.classList.remove("sent");
      void submit.offsetWidth; // reinicia la animación
      submit.classList.add("sent");
      showToast("✉️ ¡Mensaje enviado! Te responderé lo antes posible.");

      form.reset();
      form.querySelectorAll(".field").forEach(field => field.classList.remove("valid", "invalid"));
      updateCounter();
    } catch (error) {
      console.error(error);
      showToast("❌ No se pudo enviar el mensaje. Inténtalo de nuevo en unos minutos.");
    } finally {
      submit.disabled = false;
      submit.firstChild.textContent = submitText;
    }
  });
});
