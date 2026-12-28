#!/usr/bin/env bash
# Prepara claude-seo y la orden `geo` en un hilo en la nube, donde no se puede
# descargar Chromium: usa el que ya viene instalado en /opt/pw-browsers.
set -euo pipefail
aqui="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
datos="${CLAUDE_SEO_DATA_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/claude-seo}"

"$aqui/claude-seo" setup --skip-browser
"$datos/.venv/bin/python" - "$datos" <<'PY'
import json, pathlib, sys
import playwright

datos = pathlib.Path(sys.argv[1])
lista = pathlib.Path(playwright.__file__).parent / "driver/package/browsers.json"
revision = {b["name"]: b["revision"] for b in json.loads(lista.read_text())["browsers"]}
instalado = False
for nombre, carpeta, ejecutable in (
    ("chromium", "chrome-linux64", "chrome"),
    ("chromium-headless-shell", "chrome-headless-shell-linux64", "chrome-headless-shell"),
):
    base = nombre.replace("-", "_")
    origen = pathlib.Path("/opt/pw-browsers") / base
    if not origen.exists():
        continue
    destino = datos / "ms-playwright" / f"{base}-{revision[nombre]}"
    (destino / carpeta).mkdir(parents=True, exist_ok=True)
    enlace = destino / carpeta / ejecutable
    if not enlace.exists():
        enlace.symlink_to(origen)
    (destino / "INSTALLATION_COMPLETE").touch()
    instalado = True
if instalado:
    estado = datos / "runtime-state.json"
    contenido = json.loads(estado.read_text())
    contenido["browser_ready"] = True
    estado.write_text(json.dumps(contenido))
PY
uv tool install -q "geo-optimizer-skill==4.34.1"
"$aqui/claude-seo" doctor
geo --version
