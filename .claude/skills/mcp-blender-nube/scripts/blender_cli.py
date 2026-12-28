"""Subconjunto de la línea de órdenes de Blender en segundo plano, sobre el módulo bpy.

Las opciones se aplican en orden, como en Blender.
"""
import os
import runpy
import sys
import traceback

import bpy


def ejecutar(codigo_error, accion):
    try:
        accion()
    except SystemExit as salida:
        if salida.code:
            raise
    except Exception:
        traceback.print_exc()
        if codigo_error:
            sys.exit(codigo_error)


def main():
    exe, args = sys.argv[1], sys.argv[2:]
    sys.argv = [exe, *args]
    bpy.app.binary_path = exe
    codigo_error = 0
    pendientes = args[: args.index("--")] if "--" in args else list(args)

    def valor(opcion):
        if not pendientes:
            sys.exit(f"{opcion} necesita un valor")
        return pendientes.pop(0)

    while pendientes:
        opcion = pendientes.pop(0)
        if opcion in ("-b", "--background"):
            continue
        if opcion in ("-v", "--version"):
            print("Blender", bpy.app.version_string)
            return
        if opcion == "--factory-startup":
            bpy.ops.wm.read_factory_settings()
        elif opcion == "--python-exit-code":
            codigo_error = int(valor(opcion))
        elif opcion == "--python-expr":
            expresion = valor(opcion)
            ejecutar(codigo_error, lambda: exec(expresion, {"__name__": "__main__"}))
        elif opcion in ("-P", "--python"):
            ruta = os.path.abspath(valor(opcion))
            sys.path.insert(0, os.path.dirname(ruta))
            ejecutar(codigo_error, lambda: runpy.run_path(ruta, run_name="__main__"))
        elif opcion.startswith("-"):
            sys.exit(f"Opción de Blender no admitida aquí: {opcion}")
        else:
            bpy.ops.wm.open_mainfile(filepath=os.path.abspath(opcion))


main()
sys.stdout.flush()
