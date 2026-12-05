# XurxoDev Skills

[English](README.md) · [Español](README-es.md)

Las skills para agentes que uso en proyectos reales. Pequeñas, legibles y pensadas para que tú controles lo que hace el agente.

Llevo más de 20 años programando y enseño Clean Architecture y testing. Estas skills salen de ese trabajo, no de un experimento de fin de semana.

Si quieres enterarte de las skills nuevas y de cómo las uso en proyectos de clientes, únete a la newsletter:

**[Suscríbete a la newsletter](https://xurxodev.com/?ref=github-skills)**

## Skills

### `create-smoke-test`

Una meta-skill. No prueba tu aplicación: construye la skill que la prueba.

Funciona con aplicaciones web (navegador) y Android (emulador). Lee el cambio y la aplicación, te propone qué flujos importan más y acuerda el diseño contigo. Después escribe la skill y la ejecuta contra tu entorno real. Cuando algo falla, comprueba si también falla sin tu cambio. Termina cuando la skill pasa dos veces seguidas en una sesión que no la escribió.

Lo que te llevas es un comando, por ejemplo `/smoke-test-<app>`, que puedes ejecutar en cada pull request.

```text
Diseña un smoke test para este PR.
```

## Instalación

Claude Code (se actualiza sola):

```bash
claude plugin marketplace add xurxodev/skills
claude plugin install xurxodev-skills@xurxodev
```

Otros agentes, con [skills.sh](https://skills.sh) (copia editable, actualización manual):

```bash
npx skills@latest add xurxodev/skills
```

## Requisitos

`create-smoke-test` necesita el CLI `gh` para leer el pull request, y además:

- Web: un MCP de navegador (Playwright MCP o Chrome DevTools MCP).
- Android: el CLI `android`, `adb` y un emulador.

## Contribuir

Las ideas y los fallos son bienvenidos. Los pull requests no. Lee [SCOPE.md](SCOPE.md) antes de abrir un issue.

## Licencia

[MIT](LICENSE)
