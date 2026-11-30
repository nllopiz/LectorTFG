/**
 * Marca el documento antes del primer pintado para que las imágenes
 * empiecen ocultas y puedan aparecer con una transición suave.
 *
 * Si no hay IntersectionObserver o se prefiere movimiento reducido,
 * no se agrega la clase y las imágenes quedan visibles desde el inicio.
 */
(function () {
  var root = document.documentElement;

  if (!("IntersectionObserver" in window)) {
    return;
  }

  if (
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  root.classList.add("reveal-ready");
})();
