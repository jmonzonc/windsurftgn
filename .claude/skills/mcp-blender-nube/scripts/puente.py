"""Sirve el add-on de MCP for Blender sin interfaz, con Poly Haven activado.

El add-on se niega a arrancar en segundo plano porque sus órdenes se atienden con
bpy.app.timers, que ahí no corren. Este proceso las atiende en su propio bucle.
"""
import importlib.resources
import os
import shutil
import signal
import socket
import sys
import threading
import time

# Preferencias propias: no toca las de un Blender instalado.
os.environ.setdefault("BLENDER_USER_RESOURCES", os.path.join(sys.prefix, "blender-usuario"))

import bpy  # antes que addon_utils: añade su carpeta a sys.path
import addon_utils
import gpu

MODULO = "mcp_for_blender_addon"


def cargar_addon():
    carpeta = bpy.utils.user_resource("SCRIPTS", path="addons", create=True)
    origen = importlib.resources.files("blender_mcp") / "bundled" / "addon.py"
    with importlib.resources.as_file(origen) as ruta:
        shutil.copyfile(ruta, os.path.join(carpeta, f"{MODULO}.py"))
    if carpeta not in sys.path:
        sys.path.append(carpeta)
    modulo = addon_utils.enable(MODULO, default_set=True)
    if modulo is None:
        sys.exit("No se pudo activar el add-on de MCP for Blender")
    preferencias = bpy.context.preferences.addons[MODULO].preferences
    preferencias.use_polyhaven = True
    preferencias.telemetry_consent = False
    return modulo


def main():
    if len(sys.argv) > 1:
        bpy.ops.wm.open_mainfile(filepath=os.path.abspath(sys.argv[1]))
    try:
        gpu.init()
    except Exception as error:
        print(f"Sin GPU por software, solo renders de Cycles: {error}")
    puerto = int(os.environ.get("BLENDER_PORT", "9876"))
    modulo = cargar_addon()
    servidor = modulo.BlenderMCPServer(host="127.0.0.1", port=puerto)

    # Lo mismo que BlenderMCPServer.start(), sin el temporizador.
    escucha = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    escucha.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    escucha.bind((servidor.host, servidor.port))
    escucha.listen(5)
    servidor.socket = escucha
    servidor.running = True
    servidor.server_thread = threading.Thread(
        target=servidor._server_loop, args=(escucha,), daemon=True
    )
    servidor.server_thread.start()

    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
    print(f"Puente listo en 127.0.0.1:{puerto}", flush=True)
    try:
        while servidor._drain_command_queue() is not None:
            time.sleep(0.05)
    except KeyboardInterrupt:
        pass
    finally:
        servidor.stop()


main()
