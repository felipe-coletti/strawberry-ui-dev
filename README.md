![Status](https://img.shields.io/badge/status-in%20development-orange)

# Strawberry UI

A UI Kit made by devs for devs, with a juicy strawberry touch.

[![Buttons, chips, fields and other components of Strawberry UI, in the light and dark themes](https://raw.githubusercontent.com/strawberry-design-system/strawberry-ui/main/docs/preview.png)](https://strawberry-design-system.github.io/strawberry-ui/)

## What is Strawberry UI?

Strawberry UI is a library of web components designed to make developers' lives easier. With a friendly look and a strawberry-inspired design, it brings a fresh touch to your projects and helps you build faster.

## Why use Strawberry UI?

- **Made for devs** – Built with the developer experience in mind, for quick and intuitive usage.  
- **Ready-to-use design** – Components come with a clean, consistent visual identity so you can focus on building.  
- **Friendly look** – Pleasant interfaces by default, no extra setup needed.  
- **Modular components** – Use only what you need, keep things simple and light.  
- **A little fun** – Because coding is better when it makes you smile.
- **Framework-agnostic** – Plain web components: they work in HTML, React, Vue, Svelte, Angular or anything else that renders to the DOM.
- **No dependencies** – No runtime dependencies, no build step and no package manager. The code in `src` is the code that runs.

## Installation

The library is the `src` folder, and it can get to your project in the way that suits it.

### Without a package manager

Copy the folder, or add the repository as a submodule to follow its versions:

```sh
git submodule add https://github.com/strawberry-design-system/strawberry-ui
```

Then load it from the page:

```html
<link rel="stylesheet" href="/strawberry-ui/src/styles/index.css">
<script type="module" src="/strawberry-ui/src/index.js"></script>
```

### With npm

```sh
npm install @strawberry-ui/elements
```

Then import it, with a bundler that accepts CSS:

```js
import '@strawberry-ui/elements/styles.css'
import '@strawberry-ui/elements'
```

The package has the same files, under shorter addresses: `@strawberry-ui/elements/components/button/sb-button.js` is `/strawberry-ui/src/components/button/sb-button.js`, and `@strawberry-ui/elements/theme` is `/strawberry-ui/src/scripts/theme.js`. The `strawberry-ui` package, without the scope, is not part of this project.

## Basic usage

```html
<sb-button variant="outline" tone="neutral">Click me</sb-button>
```

To load only what you use, import the components one by one:

```js
import '/strawberry-ui/src/components/button/sb-button.js'
```

Every component, with its properties and events, is in [`src/index.d.ts`](https://github.com/strawberry-design-system/strawberry-ui/blob/main/src/index.d.ts), and [the demo](https://strawberry-design-system.github.io/strawberry-ui/) shows them working.

- Each property is also an attribute in kebab-case: `fullWidth` is `full-width`. Booleans are true when the attribute is present, whatever its value.
- As in native inputs, the `value` and `checked` attributes are the initial state, and the properties are the current one.
- Form components work inside a `<form>`: they are submitted, validated, reset and disabled with it.
- `variant` is the shape of a component, and `tone` is what it indicates.
- A value outside the accepted ones reads as the default, without a message in the console.
- `to` is the address of every component that is a link.
- `sb-select-field` takes `<option>` children, with `disabled` and `selected`, or an `options` property with the same data.

### React

React 19 sets properties and listens to custom events. Earlier versions only write attributes, so `disabled={false}` becomes `disabled="false"`, which counts as true.

## Themes

The themes are `light`, the default, and `dark`. Set `data-theme` on any element to change it and everything inside it, or use the helpers, which also remember the choice:

```js
import { restoreTheme, toggleTheme } from '/strawberry-ui/src/scripts/theme.js'

restoreTheme()
```

Modules run after the page is parsed. To avoid a flash of the light theme, set `data-theme` on the server or in an inline script.

The components read everything from the `--sb-*` custom properties in [`src/styles`](https://github.com/strawberry-design-system/strawberry-ui/tree/main/src/styles), so redefining them is how to customize the look. For what they don't cover, the inner elements are exposed through `::part()`. The font is Poppins, which the page has to load; without it, the browser falls back to its sans-serif.

## Accessibility

The [accessibility guide](https://github.com/strawberry-design-system/strawberry-ui/blob/main/docs/accessibility.md) has the keys, the roles, the names that each component needs and the known limitations.

## Design decisions

- **Shadow DOM with shared stylesheets.** The page's CSS doesn't break the components, and theirs doesn't leak. Global CSS doesn't cross the shadow root, so the common reset is in `src/styles/base.js`.
- **Native elements inside.** The state lives in a real `<input>`, `<button>` or `<dialog>`, which brings the keyboard, validation and focus behavior. The exceptions are the select field, whose list can't be styled natively, and the radio group, which browsers don't form across shadow roots.
- **A small base class.** `src/scripts` turns the declared props into attributes and properties, so a component file has only what is specific to it.
- **CSS custom properties as the source of the tokens.** They need no conversion step, and themes change without JavaScript.
- **Importable on the server.** Loading the modules where there is no DOM doesn't fail, but nothing is rendered there: the components appear when the browser defines them.

## Development

There is nothing to install. Browsers don't load modules from `file://`, so serve the repository with any static server, such as:

```sh
python3 -m http.server
```

- `/demo/` shows every component.
- `/test/` runs the tests in the browser that opens it. The result is in the page and in its title.

The tests simulate the events, so they don't cover what only a real keyboard or mouse triggers, such as the Tab order.

To release a version, set it in `package.json` and, once that is in `main`, publish a GitHub release with the tag `v` and the version, such as `v1.2.3`. The [workflow](https://github.com/strawberry-design-system/strawberry-ui/blob/main/.github/workflows/publish.yml) runs the tests and sends it to npm, where a maintainer approves it.

## Contributing

Want to help make Strawberry UI even sweeter? Contributions are more than welcome. Open an issue or submit a pull request — let's build this together.

## License

See [LICENSE](https://github.com/strawberry-design-system/strawberry-ui/blob/main/LICENSE) for details. The icons come from [Feather](https://feathericons.com), under [its own MIT license](https://github.com/strawberry-design-system/strawberry-ui/blob/main/src/licenses/feather.txt).
