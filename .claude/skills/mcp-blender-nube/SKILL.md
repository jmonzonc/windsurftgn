---
name: mcp-blender-nube
description: Punto de partida obligatorio de cualquier trabajo 3D de este proyecto (modelar, texturizar, iluminar, renderizar, animar, exportar GLB para la web). Arranca Blender 5.3 y MCP for Blender con Poly Haven en un hilo en la nube, sin interfaz, y explica cuándo usar el Blender del ordenador local. Usar antes de las skills blender-*.
---

# Blender, MCP for Blender y Poly Haven

Norma del proyecto: todo lo 3D se hace con MCP for Blender, las skills `blender-*` y Poly Haven.

## En un hilo en la nube

No hay instalador de Blender (`download.blender.org` está bloqueado). Se usa `bpy` 5.3.1, el módulo oficial de Blender en PyPI.

```bash
S="${CLAUDE_SKILL_DIR}/scripts"
"$S/preparar.sh"                             # una vez por contenedor; ocupa 1,1 GB
export BLENDER_EXE="$S/blender"              # para las herramientas de las skills blender-*
PY="$HOME/.blender-nube/venv/bin/python"
```

**MCP for Blender.** Lanza el puente en segundo plano (`run_in_background`) y llama a las herramientas. Una sola escena vive mientras viva el puente.

```bash
"$PY" "$S/puente.py" [escena.blend]          # escucha en 127.0.0.1:9876
"$PY" "$S/llamar.py"                         # lista las herramientas
"$PY" "$S/llamar.py" get_scene_info
"$PY" "$S/llamar.py" search_assets '{"source":"polyhaven","query":"beach sand","limit":5}'
"$PY" "$S/llamar.py" import_asset '{"source":"polyhaven","id":"coast_sand_01","asset_type":"textures","resolution":"1k","apply_to":["Suelo"]}'
"$PY" "$S/llamar.py" execute_blender_code @codigo.json      # {"code": "..."}
"$PY" "$S/llamar.py" look '{"mode":"camera","max_size":768}' # devuelve la ruta de la imagen
```

Si el hilo ya tiene herramientas `mcp__blender__*`, úsalas en vez de `llamar.py`; el puente hace falta igual.

**Herramientas de las skills** (procesos sueltos sobre un `.blend` guardado, sin puente):

```bash
python3 "${CLAUDE_SKILL_DIR}/../blender-core/scripts/run_in_blender.py" --blend escena.blend --tool qa_check -- --objects Tabla
```

Guarda el `.blend` con `bpy.ops.wm.save_as_mainfile` antes de pasar del puente a estas herramientas, y en `/mnt/project-files/` lo que deba durar.

### Límites

- Sin tarjeta gráfica. Renderiza con **Cycles** en CPU, a baja resolución mientras pruebas. EEVEE funciona por software, pero tarda mucho: 42 s un fotograma de 480 × 270.
- No hay ventana: ni operadores que exijan interfaz ni `track_camera`.
- Animaciones largas y renders finales a 4K: mejor en el ordenador local.

## En el ordenador local

Para ver la escena en vivo o usar su tarjeta gráfica: Blender abierto, el add-on instalado (`uvx mcp-for-blender@2.7.0 install-addon`), Poly Haven marcado en el panel *MCP for Blender* (tecla N) y el servidor conectado. El `.mcp.json` del repositorio ya declara el servidor para Claude Code. Desde un hilo se llega con una sesión de Remote Control.

## Reglas

- **Poly Haven primero** para HDRI, texturas y modelos: es CC0 y no pide clave.
- No uses sin permiso expreso `generate_3d`, `rig_model`, `generate_image`, `generate_video`, `generate_gaussian_world` ni `render_cloud`: son de pago o envían la escena a terceros. Sketchfab y Poly Pizza tienen licencias que varían por modelo.
- La telemetría va desactivada (`DISABLE_TELEMETRY=true`). No la actives.
- Para la web, exporta GLB con `export_asset --preset web`, comprueba con `check_export` y vigila el peso: Core Web Vitals no puede empeorar.
