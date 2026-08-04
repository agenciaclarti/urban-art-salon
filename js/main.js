/* ==========================================================
   URBAN ART SALON — main.js
   Vanilla JS · sem dependências
   Desenvolvido por ClarTI
   ========================================================== */
"use strict";

/* ----------------------------------------------------------
   CONFIGURAÇÃO
   SUBSTITUIR: número real do WhatsApp (DDI + DDD + número)
---------------------------------------------------------- */
const WHATSAPP_NUMERO = "5522999999999";

const prefereMenosMovimento = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

/* ----------------------------------------------------------
   1. Links de WhatsApp
   Gera wa.me com mensagem contextual definida em data-wa-msg
---------------------------------------------------------- */
function iniciarLinksWhatsApp() {
  const links = document.querySelectorAll("[data-wa]");
  links.forEach((link) => {
    const msg =
      link.dataset.waMsg ||
      "Olá! Gostaria de agendar um horário no Urban Art Salon.";
    link.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(msg)}`;
    link.target = "_blank";
    link.rel = "noopener";
  });
}

/* ----------------------------------------------------------
   2. Header: muda de estado após 60px de scroll
   (throttle via requestAnimationFrame)
---------------------------------------------------------- */
function iniciarHeaderScroll() {
  const header = document.getElementById("header");
  const waFloat = document.getElementById("waFloat");
  let aguardandoFrame = false;

  function aoRolar() {
    header.classList.toggle("is-scrolled", window.scrollY > 60);
    waFloat.classList.toggle("is-visible", window.scrollY > 400);
    aguardandoFrame = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!aguardandoFrame) {
        aguardandoFrame = true;
        requestAnimationFrame(aoRolar);
      }
    },
    { passive: true },
  );

  aoRolar();
}

/* ----------------------------------------------------------
   3. Menu mobile: abre/fecha com trava de scroll do body
---------------------------------------------------------- */
function iniciarMenuMobile() {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  function alternarMenu(forcarFechar = false) {
    const abrir = forcarFechar ? false : !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", abrir);
    document.body.classList.toggle("no-scroll", abrir);
    burger.setAttribute("aria-expanded", String(abrir));
    burger.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  }

  burger.addEventListener("click", () => alternarMenu());

  // Fecha ao clicar em qualquer link do menu
  nav
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", () => alternarMenu(true)));

  // Fecha com ESC
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open"))
      alternarMenu(true);
  });
}

/* ----------------------------------------------------------
   4. Animações de entrada com IntersectionObserver
   Stagger automático em elementos irmãos dentro de grids
---------------------------------------------------------- */
function iniciarAnimacoesScroll() {
  const alvos = document.querySelectorAll(".reveal");
  if (prefereMenosMovimento || !("IntersectionObserver" in window)) {
    alvos.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;

        const el = entrada.target;
        // Stagger: atraso proporcional à posição entre irmãos .reveal
        const pai = el.parentElement;
        const irmaos = [...pai.children].filter((c) =>
          c.classList.contains("reveal"),
        );
        if (irmaos.length > 1) {
          el.style.setProperty("--stagger", `${irmaos.indexOf(el) * 0.08}s`);
        }

        el.classList.add("is-visible");
        observador.unobserve(el);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
  );

  alvos.forEach((el) => observador.observe(el));
}

/* ----------------------------------------------------------
   5. Lightbox da galeria
   Abrir · fechar (X, ESC, clique fora) · navegar (setas)
---------------------------------------------------------- */
function iniciarLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const itens = [...document.querySelectorAll("[data-lightbox] img")];
  let indiceAtual = 0;
  let elementoOrigem = null;

  function abrir(indice) {
    indiceAtual = indice;
    atualizar();
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    document.getElementById("lbClose").focus();
  }

  function fechar() {
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
    if (elementoOrigem) elementoOrigem.focus();
  }

  function navegar(direcao) {
    indiceAtual = (indiceAtual + direcao + itens.length) % itens.length;
    atualizar();
  }

  function atualizar() {
    const img = itens[indiceAtual];
    lbImg.src = img.src;
    lbImg.alt = img.alt;
  }

  itens.forEach((img, i) => {
    img.closest("[data-lightbox]").addEventListener("click", (e) => {
      elementoOrigem = e.currentTarget;
      abrir(i);
    });
  });

  document.getElementById("lbClose").addEventListener("click", fechar);
  document
    .getElementById("lbPrev")
    .addEventListener("click", () => navegar(-1));
  document.getElementById("lbNext").addEventListener("click", () => navegar(1));

  // Clique fora da imagem fecha
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) fechar();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") fechar();
    if (e.key === "ArrowLeft") navegar(-1);
    if (e.key === "ArrowRight") navegar(1);
  });
}

/* ----------------------------------------------------------
   6. Carrossel de depoimentos
   Autoplay · pausa no hover/foco · dots de navegação
---------------------------------------------------------- */
function iniciarCarrossel() {
  const carrossel = document.getElementById("carousel");
  const track = document.getElementById("depoTrack");
  const dotsWrap = document.getElementById("depoDots");
  const slides = track.children.length;
  let indice = 0;
  let timer = null;

  // Cria os dots dinamicamente
  for (let i = 0; i < slides; i++) {
    const dot = document.createElement("button");
    dot.className = "depo__dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Depoimento ${i + 1} de ${slides}`);
    dot.addEventListener("click", () => irPara(i, true));
    dotsWrap.appendChild(dot);
  }
  const dots = [...dotsWrap.children];

  function irPara(novoIndice, reiniciar = false) {
    indice = (novoIndice + slides) % slides;
    track.style.transform = `translateX(-${indice * 100}%)`;
    dots.forEach((d, i) => {
      d.classList.toggle("is-active", i === indice);
      d.setAttribute("aria-selected", String(i === indice));
    });
    if (reiniciar) reiniciarAutoplay();
  }

  function iniciarAutoplay() {
    if (prefereMenosMovimento) return;
    timer = setInterval(() => irPara(indice + 1), 5000);
  }

  function pararAutoplay() {
    clearInterval(timer);
    timer = null;
  }

  function reiniciarAutoplay() {
    pararAutoplay();
    iniciarAutoplay();
  }

  // Pausa no hover e no foco (acessibilidade)
  carrossel.addEventListener("mouseenter", pararAutoplay);
  carrossel.addEventListener("mouseleave", iniciarAutoplay);
  carrossel.addEventListener("focusin", pararAutoplay);
  carrossel.addEventListener("focusout", iniciarAutoplay);

  irPara(0);
  iniciarAutoplay();
}

/* ----------------------------------------------------------
   7. Destaque do dia atual na tabela de horários
---------------------------------------------------------- */
function destacarDiaAtual() {
  const hoje = new Date().getDay(); // 0 = domingo … 6 = sábado
  const linha = document.querySelector(
    `#tabelaHorarios tr[data-dia="${hoje}"]`,
  );
  if (linha) linha.classList.add("is-hoje");
}

/* ----------------------------------------------------------
   8. Ano dinâmico no footer
---------------------------------------------------------- */
function atualizarAno() {
  document.getElementById("ano").textContent = new Date().getFullYear();
}

/* ----------------------------------------------------------
   Inicialização
---------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  iniciarLinksWhatsApp();
  iniciarHeaderScroll();
  iniciarMenuMobile();
  iniciarAnimacoesScroll();
  iniciarLightbox();
  iniciarCarrossel();
  destacarDiaAtual();
  atualizarAno();
});
