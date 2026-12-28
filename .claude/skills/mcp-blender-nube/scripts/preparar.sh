#!/usr/bin/env bash
# Prepara Blender sin interfaz y MCP for Blender en un hilo en la nube (Linux x86_64).
set -euo pipefail

BPY_VERSION="5.3.1"
MCP_VERSION="2.7.0"
DEST="${BLENDER_NUBE_HOME:-$HOME/.blender-nube}"

command -v uv >/dev/null || { echo "Falta uv" >&2; exit 1; }
# --allow-existing: repetir el script no borra el entorno.
uv venv -q --allow-existing --python 3.13 "$DEST/venv"
uv pip install -q --python "$DEST/venv/bin/python" "bpy==$BPY_VERSION" "mcp-for-blender==$MCP_VERSION"

# Solo EEVEE los necesita; Cycles funciona sin ellos.
if ! ldconfig -p | grep -q 'libEGL\.so\.1' && [ "$(id -u)" = 0 ] && command -v apt-get >/dev/null; then
  { apt-get update -q && apt-get install -y -q libegl1 libgl1-mesa-dri; } >"$DEST/apt.log" 2>&1 \
    || echo "Aviso: sin libEGL, EEVEE no funcionará (ver $DEST/apt.log)" >&2
fi

aqui="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
"$aqui/blender" -b --python-expr 'import bpy; print("Blender", bpy.app.version_string, "listo")'
echo "export BLENDER_EXE=\"$aqui/blender\""
