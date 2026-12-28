# Skills vendorizadas

## Diseño

Copia sin cambios de las 22 skills de `jmonzonc/undalab-pre` (`.claude/skills`, commit `829f6d0`). Los «quitado» y «corregido» de las notas se hicieron allí.

| Skill | Origen | Licencia | Notas |
|---|---|---|---|
| `gsap-core`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-plugins`, `gsap-utils`, `gsap-performance` | gsap-skills (oficiales de GSAP) | MIT | En `gsap-scrolltrigger`, corregido el ejemplo de scroll horizontal (`Max.max`, sin `scrub`) y añadida la sincronización con Lenis. |
| `emil-design-eng`, `choreograph`, `animate`, `animation-performance`, `apple-design`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `fix-layout-shift`, `mobile-native` | github.com/emilkowalski/skills | MIT | En `review-animations`, quitado `disable-model-invocation` para que los agentes puedan usarla. |
| `shader-glsl`, `threejs-animation`, `particle-system` | github.com/iart-ai/webgl-animation-skills | MIT | `threejs-animation` y `particle-system`, solo si el proyecto usa Three.js. |
| `scroll-craft` | github.com/nateherkai/scroll-craft | MIT | **Quitado `scripts/kie.mjs`**, que sube imágenes a kie.ai (de pago); requiere OK de Jose. Quitado `allowed-tools`, que preaprobaba Bash. Necesita Chrome, ffmpeg y `playwright-core`. |
| `playwright-skill` | github.com/lackeyjb/playwright-skill | MIT | Para local (`npm run setup`); en la nube Playwright ya está instalado. Quitado `allowed-tools`, que preaprobaba node y npm. |

La identidad de marca de Windsurf Tarragona manda sobre cualquier sugerencia de estas skills.

## SEO, GEO y Blender

Añadidas el 28-12-2026, tras leer scripts, hooks y licencias.

| Skill | Origen (commit) | Licencia | Notas |
|---|---|---|---|
| `seo` y 25 `seo-*`, más 17 agentes en `.claude/agents` | github.com/AgriciDaniel/claude-seo 3.0.1 (`63e1a59`) | MIT; `seo-flow`, CC BY 4.0 | Fuera: `seo-shopify`, `seo-ecommerce`, `seo-posthog` y `seo-image-gen` (servicios que no se usan). Sin sus hooks, que interceptarían cada lectura y escritura. Quitado el pie publicitario que `/seo` añadía a los informes. Rutas adaptadas al repositorio; el entorno Python va en `~/.local/share/claude-seo`. |
| `geo-optimizer` | github.com/Auriti-Labs/geo-optimizer-skill 4.34.1 (`a8074e4`) | MIT | Quitada la publicidad de su servicio de pago. La orden `geo` sale de PyPI. |
| 28 `blender-*` | github.com/EL4CTEO/blender-skills 2.1.3 (`d26a132`) | MIT (`blender-core/LICENSE`) | Quitados los metadatos de Codex. |
| `mcp-blender-nube` | propia | — | Blender 5.3.1 (`bpy`) y MCP for Blender 2.7.0 (GPL-3.0, se instala de PyPI, no se copia aquí) con Poly Haven. |

Descartadas: `kevinbadi/blender-skills` (sin licencia, así que no se puede copiar) y la `geo-optimizer` de NotFair (otra herramienta).

Preparación en un contenedor en la nube:

```bash
.claude/skills/seo/scripts/preparar-nube.sh            # claude-seo y geo, unos 15 s
.claude/skills/mcp-blender-nube/scripts/preparar.sh    # Blender, MCP y Poly Haven, 1,1 GB
```

`seo-dataforseo` necesita el conector de DataForSEO y `seo-google` credenciales de Google; sin ellos, el resto funciona.
