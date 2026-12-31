<p align="center">
  <a href="https://xurxodev.com/?ref=github-skills">
    <img alt="XurxoDev Agent Skills" src="assets/header.png" width="600">
  </a>
</p>

# XurxoDev Skills

[English](README.md) · [Español](README-es.md)

Las skills para agentes que uso en proyectos reales. Pequeñas, legibles y pensadas para que tú controles lo que hace el agente.

Llevo más de 20 años programando y enseño Clean Architecture y testing. Estas skills salen de ese trabajo, no de un experimento de fin de semana.

Si quieres enterarte de las skills nuevas y de cómo las uso en proyectos de clientes, únete a la newsletter:

**[Suscríbete a la newsletter](https://xurxodev.com/?ref=github-skills)**

## Demo

Un precio por encima del límite se guarda. La smoke test web lo encuentra.

https://github.com/user-attachments/assets/571d5505-a242-4254-859d-fa8c5952c8ae

## Skills

Las dos son meta-skills. No prueban tu aplicación: construyen la skill que la prueba. Cada una lee el cambio y la aplicación, te propone qué flujos importan más y acuerda el diseño contigo. Después escribe la skill y la ejecuta contra tu entorno real. Cuando algo falla, comprueba si también falla sin tu cambio. Termina cuando la skill pasa dos veces seguidas en una sesión que no la escribió.

Lo que te llevas es un comando, por ejemplo `/smoke-test-<app>`, que puedes ejecutar cuando quieras comprobar un cambio.

Hay un plugin por plataforma. Instala el que necesites; las próximas skills de esa plataforma llegarán en el mismo plugin.

| Plugin | Skills actuales |
|---|---|
| `xurxodev-web-skills` | `create-web-smoke-test` |
| `xurxodev-android-skills` | `create-android-smoke-test` |

En Claude Code el plugin no se actualiza solo por defecto (mira [Actualizar](#actualizar)). Con [skills.sh](https://skills.sh), para otros agentes, obtienes una copia editable que actualizas a mano y necesitas Node 22.20 o superior.

```bash
claude plugin marketplace add xurxodev/skills
```

El único origen oficial de estas skills es [`xurxodev/skills`](https://github.com/xurxodev/skills). Instálalas con los comandos exactos de abajo, no desde un buscador ni un ranking: una copia con un nombre parecido no es mía.

### Aplicaciones web: `create-web-smoke-test`

```bash
claude plugin install xurxodev-web-skills@xurxodev
# otros agentes
npx skills@latest add xurxodev/skills --skill create-web-smoke-test
```

Necesita el CLI `gh` y un MCP de navegador (Playwright MCP o Chrome DevTools MCP).

### Aplicaciones Android: `create-android-smoke-test`

https://github.com/user-attachments/assets/d46bcacb-a377-4876-bf6e-ec87597d79cf

```bash
claude plugin install xurxodev-android-skills@xurxodev
# otros agentes
npx skills@latest add xurxodev/skills --skill create-android-smoke-test
```

Necesita el CLI `gh`, el CLI `android`, `adb`, `python3` y un emulador.

### Primera ejecución

Abre una sesión nueva en el repositorio de tu aplicación y ejecuta la skill que has instalado:

| Agente | Web | Android |
|---|---|---|
| Claude Code | `/create-web-smoke-test` | `/create-android-smoke-test` |
| Codex | `$create-web-smoke-test` | `$create-android-smoke-test` |

Te propone un diseño y espera tu aprobación antes de escribir nada. El resultado es una skill nueva para tu aplicación. Ejecútala cuando quieras comprobar un cambio (un pull request, un refactor o una actualización de dependencias): `/smoke-test-<app>` en Claude Code, `$smoke-test-<app>` en Codex.

## Ejemplo de informe

De una pasada real sobre [`android/architecture-samples`](https://github.com/android/architecture-samples), la app de tareas de Google, en una rama que permite guardar una tarea sin descripción. Recortado.

> **Veredicto:** pasa
>
> **Qué toca el cambio**
>
> | Cambio | Flujo |
> |---|---|
> | Crear con título y descripción vacía | Q1 |
> | Quitar la descripción al editar, conservando ID y estado | Q2 |
> | Mantener la validación del título al crear y editar | Q3, Q4 |
> | Mantener el guardado con ambos campos | Q2, Q4 |
>
> **Flujos**
>
> | Flujo | Con el cambio | En `main` |
> |---|---|---|
> | Q1 | pasa | comportamiento anterior confirmado |
> | Q2 | pasa | comportamiento anterior confirmado |
> | Q3 | pasa | no ejecutado |
> | Q4 | pasa | no ejecutado |
> | F1–F3 | fuera del nivel rápido | |
>
> Emulador restaurado y verificado.

## Actualizar

Claude Code deja la actualización automática desactivada en los marketplaces de terceros. Actívala en `/plugin` para el marketplace `xurxodev`, o actualiza a mano y abre una sesión nueva:

```bash
claude plugin marketplace update xurxodev
claude plugin update xurxodev-web-skills@xurxodev      # o xurxodev-android-skills@xurxodev
```

## Estructura del repositorio

Cada plugin vive en `plugins/<plugin>/`, con su propio `plugin.json` y una carpeta `skills/` donde cada subcarpeta es una skill.

Las dos skills de smoke test se generan desde `src/smoke-test/`, que contiene el texto común y una carpeta por plataforma. Edita la fuente, nunca los ficheros generados: ejecuta `yarn build` después de un cambio y `yarn build:check` para confirmar que coinciden.

Después de clonar, ejecuta `nvm use`, `corepack enable` y `yarn install`, y activa una vez la comprobación antes del push: `git config core.hooksPath .githooks`.

## Contribuir

Las ideas y los fallos son bienvenidos. Los pull requests no. Lee [SCOPE.md](SCOPE.md) antes de abrir un issue.

## Licencia

[MIT](LICENSE)
