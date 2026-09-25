/* =========================================================
   PORTFOLIO DAVID — script.js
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

  /* ---------- Año en el footer ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Nombre animado letra a letra ---------- */
  const heroName = document.getElementById("heroName");
  const name = heroName.textContent.trim();
  heroName.textContent = "";
  [...name].forEach((letter, i) => {
    const span = document.createElement("span");
    span.className = "char";
    span.textContent = letter;
    span.style.animationDelay = `${0.25 + i * 0.08}s`;
    heroName.appendChild(span);
  });

  /* ---------- Efecto máquina de escribir ---------- */
  const typingEl = document.getElementById("typing");
  const phrases = [
    "Desarrollador web en formación",
    "HTML · CSS · Java · Linux",
    "Creatividad + estructura",
    "Aprendiendo cada día"
  ];
  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function type() {
    const current = phrases[phraseIndex];
    typingEl.textContent = current.slice(0, charIndex);

    let delay = deleting ? 40 : 85;

    if (!deleting && charIndex === current.length) {
      delay = 1800;
      deleting = true;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    } else {
      charIndex += deleting ? -1 : 1;
    }
    setTimeout(type, delay);
  }
  if (reduceMotion) {
    typingEl.textContent = phrases[0];
  } else {
    setTimeout(type, 1200);
  }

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
    toTop.classList.toggle("show", scrollY > 600);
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

  /* ---------- Enlace activo según la sección visible ---------- */
  const sections = document.querySelectorAll("main section[id]");
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(section => sectionObserver.observe(section));

  /* ---------- Animaciones al hacer scroll (reveal) ---------- */
  // Retraso escalonado para elementos dentro de una misma cuadrícula
  document.querySelectorAll(".values, .skills, .projects").forEach(group => {
    group.querySelectorAll(".reveal").forEach((el, i) => {
      el.style.setProperty("--delay", `${i * 0.12}s`);
    });
  });

  // Aparición escalonada de los elementos de las listas de habilidades
  document.querySelectorAll(".skill, .soft").forEach(item => {
    item.style.opacity = "0";
    item.style.transform = "translateY(15px)";
    item.style.transition = "opacity .6s ease, transform .6s ease, background .3s, color .35s, border-color .3s, box-shadow .35s";
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("visible");

      // Si contiene listas, las animamos una a una
      el.querySelectorAll(".skill, .soft").forEach((item, i) => {
        setTimeout(() => {
          item.style.opacity = "1";
          item.style.transform = "";
        }, 250 + i * 90);
      });

      observer.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  /* ---------- Efecto 3D (tilt) en tarjetas ---------- */
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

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

        // Posición del brillo (usado en las tarjetas de valores)
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
      });

      card.addEventListener("mouseleave", () => {
        card.style.transition = "transform .6s cubic-bezier(.22, 1, .36, 1)";
        card.style.transform = "";
      });
    });
  }

  /* ---------- Parallax suave de los blobs del hero ---------- */
  const blobs = document.querySelectorAll(".hero__blob");
  if (canHover && !reduceMotion) {
    document.querySelector(".hero").addEventListener("mousemove", e => {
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
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  document.getElementById("devButton").addEventListener("click", () => {
    showToast("🛠️ La App de ahorro está en pleno desarrollo. ¡Muy pronto podrás verla!");
  });
});
