import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Scroll-driven camera feel: scenes pull focus as they arrive and fall out of focus as they leave. */
export function cinema() {
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width:861px)', any: 'all' }, (ctx) => {
    const wide = !!ctx.conditions?.wide, blur = wide ? 14 : 8;
    gsap.fromTo('.hero .words > *', { filter: 'blur(0px)', opacity: 1, y: 0 }, { filter: `blur(${blur}px)`, opacity: 0, y: -70, stagger: 0.05, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=460', scrub: 0.5 } });
    gsap.fromTo('.hero .globe', { scale: 1, y: 0 }, { scale: 1.22, y: 90, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 } });
    gsap.utils.toArray<HTMLElement>('.heading > *, .roles article, .tile, .contact .words > *').forEach((el) => {
      gsap.from(el, { filter: `blur(${blur}px)`, opacity: 0, y: 50, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 102%', end: 'top 78%', scrub: 0.6 } });
    });
    gsap.from('.app', { filter: `blur(${blur}px)`, opacity: 0, y: 90, scale: 0.94, rotateX: wide ? 14 : 0, transformPerspective: 1400, transformOrigin: '50% 0', ease: 'power2.out', scrollTrigger: { trigger: '.app', start: 'top 100%', end: 'top 55%', scrub: 0.6 } });
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  return () => mm.revert();
}
