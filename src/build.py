"""Arma las 3 propuestas (a/, b/, c/) desde src/template.html.
Uso:  python -I src/build.py      (desde la carpeta landing-vsl-propuestas)"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))
from heroes import HEROES, PRELOAD, THEME, THEME_DARK, SCHEME  # noqa: E402

BASE_URL = "https://alejandrorodriguezovdr-debug.github.io/antonio-vera-vsl-borrador/"

tpl = (ROOT / "src" / "template.html").read_text(encoding="utf-8")
for v, hero in HEROES.items():
    cfg = {
        "variant": v,
        "lang": "es",
        "n8n": {"webhook": "", "availability": "", "book": ""},
        "scheduling": {"office_tz": "America/New_York", "horizon_days": 10, "min_notice_min": 120, "duration_min": 30},
        "tracking": {"meta_pixel_id": "", "gtm_id": ""},
        "phone": "+18133301223",
        "desarrollo": "antonio-vera-primeros-compradores",
    }
    html = (tpl.replace("{{VARIANT}}", v)
               .replace("{{HERO}}", hero)
               .replace("{{HERO_PRELOAD}}", PRELOAD[v])
               .replace("{{THEME_COLOR_DARK}}", THEME_DARK[v])
               .replace("{{COLOR_SCHEME}}", SCHEME[v])
               .replace("{{THEME_COLOR}}", THEME[v])
               .replace("{{OG_URL}}", f"{BASE_URL}assets/img/og-{v}.jpg")
               .replace("{{CONFIG}}", json.dumps(cfg, ensure_ascii=False)))
    assert "{{" not in html, f"placeholder sin reemplazar en {v}"
    out = ROOT / v
    out.mkdir(exist_ok=True)
    (out / "index.html").write_text(html, encoding="utf-8")
    print("ok", v, len(html))
