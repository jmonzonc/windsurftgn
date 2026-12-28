"""Cliente de MCP for Blender para hilos que no tienen sus herramientas cargadas.

  llamar.py                         lista las herramientas
  llamar.py HERRAMIENTA '{"a": 1}'  llama a una (JSON, o @archivo.json)
"""
import asyncio
import base64
import json
import os
import sys
import tempfile
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


async def main():
    servidor = StdioServerParameters(
        command=sys.executable,
        args=["-m", "blender_mcp"],
        env={**os.environ, "DISABLE_TELEMETRY": "true"},
    )
    with open(os.devnull, "w") as silencio:
        registro = sys.stderr if os.environ.get("MCP_DEBUG") else silencio
        async with stdio_client(servidor, errlog=registro) as (lee, escribe):
            async with ClientSession(lee, escribe) as sesion:
                await sesion.initialize()
                if len(sys.argv) < 2:
                    for h in (await sesion.list_tools()).tools:
                        print(f"{h.name}: {(h.description or '').strip().splitlines()[0]}")
                    return 0
                crudo = sys.argv[2] if len(sys.argv) > 2 else "{}"
                if crudo.startswith("@"):
                    crudo = Path(crudo[1:]).read_text("utf-8")
                resultado = await sesion.call_tool(sys.argv[1], json.loads(crudo))
                for parte in resultado.content:
                    if parte.type == "text":
                        print(parte.text)
                    elif parte.type == "image":
                        extension = parte.mimeType.split("/")[-1]
                        with tempfile.NamedTemporaryFile(
                            prefix="blender-", suffix=f".{extension}", delete=False
                        ) as imagen:
                            imagen.write(base64.b64decode(parte.data))
                        print(f"Imagen: {imagen.name}")
                return 1 if resultado.isError else 0


sys.exit(asyncio.run(main()))
