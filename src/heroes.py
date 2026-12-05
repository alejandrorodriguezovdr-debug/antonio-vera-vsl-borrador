# Hero de cada propuesta. Todas usan el mismo VSL y el mismo botón; cambia el ángulo visual.

CHECKS = ('<p class="notes"><span><svg><use href="#i-check"/></svg>Gratis</span>'
          '<span><svg><use href="#i-check"/></svg>30 minutos</span>'
          '<span><svg><use href="#i-check"/></svg>En español</span></p>')

CTA = ('<div class="cta-row"><a class="btn btn--lg" href="#agendar" data-cta data-cta-name="inicio">'
       'Agenda tu llamada gratis de 30 minutos<svg class="btn__ic"><use href="#i-arrow"/></svg></a></div>')


def vsl(poster, pos="50% 50%"):
    return f'''<div class="vsl rv" role="img" aria-label="Aquí irá el video de Antonio Vera (próximamente)">
        <img class="vsl__poster" src="../assets/img/{poster}-sm.webp" srcset="../assets/img/{poster}-sm.webp 600w, ../assets/img/{poster}.webp 1080w" sizes="(min-width:960px) 60vw, 100vw" alt="" style="object-position:{pos}" fetchpriority="high">
        <span class="vsl__veil"></span>
        <span class="vsl__play"><svg><use href="#i-play"/></svg></span>
        <p class="vsl__soon"><b>Próximamente</b><span>Aquí va el video de Antonio, de 4 minutos.</span></p>
        <span class="vsl__bar"><i></i></span>
      </div>'''


H1_TEXT = 'Primeros compradores en Tampa: deja de pagar renta y <em>estrena tu casa nueva.</em>'
LEAD = '<p class="lead hero__lead">Mira este video de <b>4 minutos</b> antes de firmar otro año de renta.</p>'

# A · Casa luminosa: título, subtítulo y debajo el video tipo YouTube (sin marca); el botón va justo debajo del video
HERO_A = f'''  <section class="hero hero--a">
    <div class="wrap hero__stack">
      <p class="eyebrow rv">Primeros compradores · Bahía de Tampa</p>
      <h1 class="h1 rv">{H1_TEXT}</h1>
      {LEAD.replace('class="lead', 'class="lead rv')}
      {vsl("antonio-casa", "50% 38%")}
      <div class="rv hero__act">{CTA}{CHECKS}</div>
    </div>
  </section>'''

# B · Confianza azul (foto real de la casa a todo lo ancho, video montado encima)
HERO_B = f'''  <section class="hero hero--b">
    <div class="hero__bg" aria-hidden="true"><img src="../assets/img/casa-antonio-sm.webp" srcset="../assets/img/casa-antonio-sm.webp 600w, ../assets/img/casa-antonio.webp 1080w" sizes="100vw" alt="" fetchpriority="high"></div>
    <div class="wrap hero__in">
      <div class="hero__text">
        <p class="eyebrow rv">Primeros compradores · Bahía de Tampa</p>
        <h1 class="h1 rv">{H1_TEXT}</h1>
        {LEAD.replace('class="lead', 'class="lead rv')}
      </div>
    </div>
  </section>
  <section class="vsl-sec">
    <div class="wrap vsl-sec__in">
      {vsl("antonio-cocina", "50% 30%")}
      <div class="rv vsl-sec__act">{CTA}{CHECKS}</div>
    </div>
  </section>'''

# C · Cinematográfica (video real en bucle a pantalla completa; el VSL justo debajo)
HERO_C = f'''  <section class="hero hero--c">
    <video class="hero__video" autoplay muted loop playsinline preload="auto" poster="../assets/img/casa-antonio-sm.webp" aria-hidden="true"><source src="../assets/video/casa-loop.mp4" type="video/mp4"></video>
    <span class="hero__shade" aria-hidden="true"></span>
    <div class="wrap hero__in">
      <p class="eyebrow rv">Primeros compradores · Bahía de Tampa</p>
      <h1 class="h1 rv">{H1_TEXT}</h1>
      {LEAD.replace('class="lead', 'class="lead rv')}
      <a class="hero__down rv" href="#video" data-scroll><span>Mira el video</span><svg><use href="#i-arrow"/></svg></a>
    </div>
  </section>
  <section class="vsl-sec" id="video">
    <div class="wrap vsl-sec__in">
      {vsl("casa-fachada", "50% 45%")}
      <div class="rv vsl-sec__act">{CTA}{CHECKS}</div>
    </div>
  </section>'''

HEROES = {"a": HERO_A, "b": HERO_B, "c": HERO_C}
PRELOAD = {"a": "../assets/img/antonio-casa-sm.webp", "b": "../assets/img/casa-antonio-sm.webp", "c": "../assets/img/casa-antonio-sm.webp"}
THEME = {"a": "#FFFFFF", "b": "#0F2340", "c": "#111111"}
THEME_DARK = {"a": "#0F0F0E", "b": "#0F2340", "c": "#111111"}
SCHEME = {"a": "light dark", "b": "light", "c": "light"}
