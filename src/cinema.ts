import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Scroll-driven camera feel: scenes pull focus as they arrive and fall out of focus as they leave. */
export function cinema() {
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width:861px) and (min-height:680px)', any: 'all' }, (ctx) => {
    const wide = !!ctx.conditions?.wide, blur = wide ? 16 : 9;
    const sharp = { filter: 'blur(0px)', opacity: 1, y: 0, scale: 1 };

    // Opening shot: the words drift up and blur while the portrait pushes in, then softens.
    gsap.fromTo('.hero > :not(.stage)', sharp, { filter: `blur(${blur}px)`, opacity: 0, y: -60, scale: 0.94, stagger: 0.06, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hero', start: 'top top', end: wide ? '+=420' : '+=360', scrub: 0.5 } });
    gsap.timeline({ scrollTrigger: { trigger: '.stage', start: 'top 70%', end: 'bottom 8%', scrub: 0.5 } })
      .fromTo('.stage', { scale: 1 }, { scale: 1.1, ease: 'none', duration: 0.65, immediateRender: false })
      .to('.stage', { scale: 1.2, opacity: 0, filter: `blur(${blur}px)`, ease: 'power1.in', duration: 0.35 });

    // Headings and tiles rack into focus.
    gsap.utils.toArray<HTMLElement>('.heading > *, .roles article, .tile, .contact > :not(footer)').forEach((el) => {
      gsap.from(el, { filter: `blur(${blur}px)`, opacity: 0, y: 70, scale: 1.06, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 104%', end: 'top 74%', scrub: 0.6 } });
    });
    ScrollTrigger.create({ trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: 0.6, animation: gsap.from('.contact', { scale: 0.9, ease: 'power1.out' }) });

    gsap.to('.lens.bottom', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top 80%', end: 'top 50%', scrub: true } });

    // Project cards: each one sinks out of focus as the next slides over it.
    const cards = gsap.utils.toArray<HTMLElement>('.card');
    cards.forEach((card, n) => {
      gsap.from(card.children, { filter: `blur(${blur}px)`, opacity: 0, y: 50, stagger: 0.12, ease: 'power2.out', scrollTrigger: { trigger: card, start: 'top 98%', end: 'top 50%', scrub: 0.6 } });
      if (wide && cards[n + 1]) gsap.to(card, { scale: 0.9, filter: 'blur(10px)', ease: 'none', scrollTrigger: { trigger: cards[n + 1], start: 'top 85%', end: 'top 104px', scrub: 0.4 } });
    });
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  return () => mm.revert();
}
