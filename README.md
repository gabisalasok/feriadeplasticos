# Feria de Plásticos (Formosa) — LEEME técnico y guía de actualización

Sitio estático mobile-first para **Feria de Plásticos (Formosa)** — primera marca **MASCARDI** — con catálogo de 24 productos en 6 categorías y cierre directo por WhatsApp (`3704 515351`).

## Dirección de arte y valores técnicos (`ruva-web-pro`)
- **Identidad:** logo oficial del local (`assets/logo-feria-de-plasticos.webp`) junto a `FORMOSA` sin textos repetidos; `MASCARDI` (`assets/logo-mascardi.webp`) presentado como primera marca.
- **Tokens de color (`styles.css`):**
  - `--brand`: `#D91E18` (contraste 5.14:1 con `#FFFFFF`, pasa AA)
  - `--brand-press`: `#B0140F` (6.72:1 con `#FFFFFF`)
  - `--cta`: `#141413` / `--cta-ink`: `#FFFFFF` (18.5:1)
  - `--wa`: `#168A43` (4.62:1 con `#FFFFFF`) / `--wa-press`: `#106B33` (6.51:1)
  - `--bg`: `#F4F3EE`, `--surface`: `#FFFFFF`, `--muted`: `#55524B` (7.3:1)
- **Tipografías:** `Archivo` (600, 700, 800, 900) para display/precios + `Inter` (400, 500, 600, 700) con `tabular-nums`.
- **Movimiento (`M` en `app.js`):** firme, industrial y sin rebotes (`ease: power3.out`, `dur: 0.65s`, `stagger: 0.055s`, `dist: 18px`, `lerp: 0.11`).
  - **Firma:** revelación por máscara horizontal del bloque del logo + trazo de la línea roja estructural de 2 px en cabecera, que rima en el footer con `ScrollTrigger` (`scrub`).
  - **Menos movimiento y sin JS:** bajo `prefers-reduced-motion: reduce` Lenis se desactiva y todo queda visible; bajo `no-js` el catálogo y el respaldo de estilos garantizan visibilidad completa.
- **Librerías fijadas en `vendor/`:** GSAP `3.13.0`, ScrollTrigger `3.13.0`, SplitText `3.13.0`, Lenis `1.3.11`.

## Cómo reemplazar productos y cargar fotos reales

Formato simple para organizar tu lista:
```text
Producto | variantes | precio | se vende por unidad o pack
```

1. Guardá las fotos reales optimizadas (`.webp`, 600–900 px, 4:3) dentro de la carpeta `img/`.
2. Editá `data/catalogo.js` y completá el campo `foto: "img/tu-foto.webp"` en cada producto.
3. Publicá los cambios en GitHub Pages:
```bash
git add .
git commit -m "Actualizar productos y fotos reales"
git push origin main
```

## Pendientes / Por validar
- Reemplazar ilustraciones técnicas de muestra por fotos reales en `img/` y confirmar lista definitiva de precios reales en `data/catalogo.js`.
- Confirmar si se desean sumar más categorías o aclarar horario/dirección del local en el footer.
