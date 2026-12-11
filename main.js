/* STRATA M+ — interazioni e animazioni (anime.js v5, incluso in /vendor).
   Un solo momento d'ingresso per pagina, gli altri elementi entrano allo scroll una volta sola.
   Con "riduci movimento" attivo, o se anime.js non è disponibile, il contenuto è subito visibile. */
(() => {
  'use strict';

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.site-nav');
  const A = window.anime;
  const canAnimate =
    Boolean(A) &&
    root.classList.contains('motion') &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: filetto quando la pagina scorre */
  if (header) {
    const setScrolled = () => header.classList.toggle('is-scrolled', window.scrollY > 4);
    setScrolled();
    window.addEventListener('scroll', setScrolled, { passive: true });
  }

  /* Menu mobile */
  if (menu && nav) {
    const setMenu = (open) => {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu');
      if (open && canAnimate) {
        A.animate(nav.querySelectorAll('a'), {
          opacity: [0, 1],
          y: [10, 0],
          duration: 420,
          delay: A.stagger(45),
          ease: 'outQuart',
        });
      }
    };
    menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menu.focus();
      }
    });
    window.matchMedia('(max-width: 53rem)').addEventListener('change', (event) => {
      if (!event.matches) setMenu(false);
    });
  }

  /* Modulo contatti (Web3Forms): controlli in pagina e invio senza ricaricare.
     Senza JavaScript il modulo si invia comunque in modo classico. */
  const form = document.querySelector('form[data-contact]');
  if (form && window.fetch && window.FormData) {
    const fields = [...form.querySelectorAll('input[required], textarea[required]')];
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('.form-status');
    const SENT = 'Grazie, il tuo messaggio è stato inviato. Ti risponderemo il prima possibile.';
    const FAILED = 'Non è stato possibile inviare il messaggio. Riprova tra qualche minuto.';
    const TOO_MANY = 'Troppi invii in poco tempo. Riprova tra qualche minuto.';
    const MESSAGES = {
      nome: { missing: 'Inserisci il tuo nome.' },
      email: { missing: 'Inserisci il tuo indirizzo email.', invalid: 'Inserisci un indirizzo email valido.' },
      messaggio: { missing: 'Scrivi il tuo messaggio.' },
    };

    form.noValidate = true;

    const setError = (field, message) => {
      const error = document.getElementById(`${field.id}-errore`);
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
      if (error) error.textContent = message;
    };

    const check = (field) => {
      const texts = MESSAGES[field.name] || {};
      let message = '';
      if (!field.value.trim()) message = texts.missing || field.validationMessage;
      else if (!field.validity.valid) message = texts.invalid || field.validationMessage;
      setError(field, message);
      return !message;
    };

    const setStatus = (text, kind = '') => {
      status.textContent = text;
      if (kind) status.dataset.kind = kind;
      else delete status.dataset.kind;
    };

    fields.forEach((field) => {
      field.addEventListener('blur', () => {
        if (field.value) check(field);
      });
      field.addEventListener('input', () => {
        if (field.hasAttribute('aria-invalid')) check(field);
      });
    });

    // Il pulsante resta attivo (non "disabled") per non perdere il focus durante l'invio
    let sending = false;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sending) return;
      const invalid = fields.filter((field) => !check(field));
      if (invalid.length) {
        setStatus('');
        invalid[0].focus();
        return;
      }

      sending = true;
      button.setAttribute('aria-disabled', 'true');
      form.setAttribute('aria-busy', 'true');
      setStatus('Invio in corso…');
      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        });
        const data = await response.json().catch(() => null);
        if (response.ok && data && data.success) {
          form.reset();
          fields.forEach((field) => setError(field, ''));
          setStatus(SENT, 'ok');
        } else {
          // I messaggi di Web3Forms sono in inglese: restano solo nella console
          console.warn('Web3Forms:', response.status, data && (data.message || (data.body && data.body.message)));
          setStatus(response.status === 429 ? TOO_MANY : FAILED, 'error');
        }
      } catch (error) {
        setStatus(FAILED, 'error');
      } finally {
        sending = false;
        button.removeAttribute('aria-disabled');
        form.removeAttribute('aria-busy');
      }
    });
  }

  if (!canAnimate) {
    root.classList.remove('motion');
    return;
  }
  root.classList.add('motion-ready');

  const { animate, createTimeline, stagger, onScroll, splitText, utils } = A;
  const SHOWN = 'inset(0% 0% 0% 0%)';
  const HIDDEN_BELOW = 'inset(100% 0% 0% 0%)';

  /* Ingresso: l'immagine emerge dal basso come uno strato, poi il titolo riga per riga */
  const playIntro = () => {
    const tl = createTimeline({ defaults: { ease: 'outExpo' } });
    const media = document.querySelector('[data-intro].hero-media, [data-intro].detail-media, [data-intro].page-head-media');
    const heading = document.querySelector('[data-split]');
    const rule = document.querySelector('.rule[data-intro]');
    const rest = [...document.querySelectorAll('[data-intro]')].filter(
      (el) => el !== media && el !== heading && el !== rule
    );
    let textStart = 0;

    if (media) {
      utils.set(media, { opacity: 1, clipPath: HIDDEN_BELOW });
      tl.add(media, { clipPath: SHOWN, duration: 1200, ease: 'inOutQuart' }, 0);
      const img = media.querySelector('img');
      if (img) tl.add(img, { scale: [1.1, 1], duration: 1800, ease: 'outQuart' }, 0);
      textStart = 350;
    }

    if (heading) {
      const { lines } = splitText(heading, { lines: { wrap: 'clip' } });
      utils.set(heading, { opacity: 1 });
      tl.add(lines, { y: ['110%', '0%'], duration: 1100, delay: stagger(90) }, textStart);
    }

    if (rule) {
      utils.set(rule, { opacity: 1, scaleX: 0 });
      tl.add(rule, { scaleX: 1, duration: 1100, ease: 'inOutQuart' }, textStart + 250);
    }

    if (rest.length) {
      tl.add(rest, { opacity: [0, 1], y: [14, 0], duration: 900, delay: stagger(90) }, textStart + 400);
    }
  };

  /* Scroll: i colori entrano come elenco, l'immagine "La materia" emerge come in apertura */
  const setupScroll = () => {
    document.querySelectorAll('.cards').forEach((list) => {
      animate(list.children, {
        opacity: [0, 1],
        y: [28, 0],
        duration: 900,
        delay: stagger(90, { start: 150 }),
        ease: 'outExpo',
        autoplay: onScroll({ target: list, enter: 'bottom-=10% top', sync: 'play', repeat: false }),
      });
    });

    document.querySelectorAll('[data-reveal]').forEach((media) => {
      utils.set(media, { opacity: 1, clipPath: HIDDEN_BELOW });
      const tl = createTimeline({
        autoplay: onScroll({ target: media, enter: 'bottom-=15% top', sync: 'play', repeat: false }),
      });
      tl.add(media, { clipPath: SHOWN, duration: 1200, ease: 'inOutQuart' }, 0);
      const img = media.querySelector('img');
      if (img) tl.add(img, { scale: [1.1, 1], duration: 1800, ease: 'outQuart' }, 0);
    });
  };

  /* Le righe dipendono dal font: si attende il caricamento (al massimo 1,2 s) */
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((resolve) => setTimeout(resolve, 1200))]).then(() => {
    playIntro();
    setupScroll();
  });
})();
