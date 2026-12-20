/**
 * Runs before first paint (in <head>): turns on the CSS version of the bubble intro (globals.css,
 * "First load"), so the cards inflate from the first frame instead of after the scripts load.
 * Browsers without `linear()` easing, and reduced motion, just show the page. The grid removes
 * the class when the intro has played; 6s is the fallback.
 *
 * It lives here, not in bento-grid.tsx, because that file is a client module: a value the root
 * layout imports from one reaches the browser as a reference to that module's script files, so
 * React couldn't render <head> until they had loaded. Starting before they had (when scripts are
 * already cached from another page) it lost its place and threw a hydration error.
 */
export const preIntroScript = `try{var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&CSS.supports('animation-timing-function','linear(0,1)')){d.classList.add('intro');setTimeout(function(){d.classList.remove('intro')},6000)}}catch(e){}`;
