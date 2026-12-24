![Status](https://img.shields.io/badge/status-in%20development-orange)

# Strawberry UI

A UI Kit made by devs for devs, with a juicy strawberry touch.

## What is Strawberry UI?

Strawberry UI is a library of web components designed to make developers' lives easier. With a friendly look and a strawberry-inspired design, it brings a fresh touch to your projects and helps you build faster.

## Why use Strawberry UI?

- **Made for devs** – Built with the developer experience in mind, for quick and intuitive usage.  
- **Ready-to-use design** – Components come with a clean, consistent visual identity so you can focus on building.  
- **Friendly look** – Pleasant interfaces by default, no extra setup needed.  
- **Modular components** – Use only what you need, keep things simple and light.  
- **A little fun** – Because coding is better when it makes you smile.
- **Framework-agnostic** – Plain web components: they work in HTML, React, Vue, Svelte, Angular or anything else that renders to the DOM.
- **No dependencies** – No runtime dependencies and no build step. The code in `src` is the code that runs.

## Installation

> `@strawberry-ui/elements` is not on npm yet. The `strawberry-ui` package, without the scope, is not part of this project.

```sh
npm install @strawberry-ui/elements
```

Without a bundler, copy `src` to your site and load the files directly:

```html
<link rel="stylesheet" href="/strawberry-ui/styles/index.css">
<script type="module" src="/strawberry-ui/index.js"></script>
```

## Basic usage

```js
import '@strawberry-ui/elements/styles.css'
import '@strawberry-ui/elements'
```

```html
<sb-button variant="outline" tone="neutral">Click me</sb-button>
```

To load only what you use, import the components one by one:

```js
import '@strawberry-ui/elements/components/button/sb-button.js'
```

Every component and its properties are in [`src/index.d.ts`](src/index.d.ts), and [`demo`](demo) shows them working (`npm run demo`).

- Each property is also an attribute in kebab-case: `fullWidth` is `full-width`. Booleans are true when the attribute is present, whatever its value.
- As in native inputs, the `value` and `checked` attributes are the initial state, and the properties are the current one.
- Form components work inside a `<form>`: they are submitted, validated, reset and disabled with it.
- `sb-select-field` takes `<option>` children or an `options` property.

### Events

Listen to them with `addEventListener`, or with your framework's syntax for custom elements.

| Event | From |
| --- | --- |
| `input`, `change` | form components and filter chips; `change` also from the pagination |
| `search` | search bar, on Enter; cancel it to keep the form from being submitted |
| `delete` | deletable chips |
| `close` | modal and drawer, when the user closes them |
| `show`, `hide` | tooltip |

### React

React 19 sets properties and listens to custom events. Earlier versions only write attributes, so `disabled={false}` becomes `disabled="false"`, which counts as true.

## Themes

The themes are `light`, the default, and `dark`. Set `data-theme` on any element to change it and everything inside it, or use the helpers, which also remember the choice:

```js
import { restoreTheme, toggleTheme } from '@strawberry-ui/elements/theme'

restoreTheme()
```

Modules run after the page is parsed. To avoid a flash of the light theme, set `data-theme` on the server or in an inline script.

The components read everything from the `--sb-*` custom properties in [`src/styles`](src/styles), so redefining them is how to customize the look. For what they don't cover, the inner elements are exposed through `::part()`. The font is Poppins, which the page has to load; without it, the browser falls back to its sans-serif.

## Design decisions

- **Shadow DOM with shared stylesheets.** The page's CSS doesn't break the components, and theirs doesn't leak. Global CSS doesn't cross the shadow root, so the common reset is in `src/core/styles.js`.
- **Native elements inside.** The state lives in a real `<input>`, `<button>` or `<dialog>`, which brings the keyboard, validation and focus behavior. The exceptions are the select field, whose list can't be styled natively, and the radio group, which browsers don't form across shadow roots.
- **A small base class.** `src/core` turns the declared props into attributes and properties, so a component file has only what is specific to it.
- **CSS custom properties as the source of the tokens.** They need no conversion step, and themes change without JavaScript.
- **Importable on the server.** Loading the modules in Node doesn't fail, but nothing is rendered there: the components appear when the browser defines them.

## Development

```sh
npm install
npx playwright install chromium
npm test
```

Playwright is the only development dependency, because the components need a real browser to be tested. The tests run only in Chromium.

## Contributing

Want to help make Strawberry UI even sweeter? Contributions are more than welcome. Open an issue or submit a pull request — let's build this together.

## License

See [LICENSE](LICENSE) for details.
