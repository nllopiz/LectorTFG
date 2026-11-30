/**
 * Revela las imágenes del documento cuando entran en el área visible.
 *
 * La clase reveal-ready la agrega reveal-init.js en el <head> para evitar
 * que las imágenes se muestren antes de que el observer esté listo.
 */
export function setupImageReveal({
  container,
  root,
  motionQuery,
  documentElement = document.documentElement,
  Observer = globalThis.IntersectionObserver,
} = {}) {
  if (!container) {
    return null;
  }

  const images = Array.from(container.querySelectorAll("img"));

  if (!images.length) {
    return null;
  }

  const revealAll = () => {
    images.forEach((image) => image.classList.add("is-revealed"));
  };

  if (motionQuery?.matches || typeof Observer !== "function") {
    revealAll();
    documentElement.classList.remove("reveal-ready");
    return null;
  }

  documentElement.classList.add("reveal-ready");

  const observer = new Observer(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    },
    {
      root,
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.01,
    },
  );

  images.forEach((image) => observer.observe(image));

  motionQuery?.addEventListener?.("change", (event) => {
    if (!event.matches) {
      return;
    }

    observer.disconnect();
    revealAll();
    documentElement.classList.remove("reveal-ready");
  });

  return observer;
}
