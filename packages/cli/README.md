# skills-ui

A local browser UI to manage installed agent skills (list, inspect, search, install, update, remove), built on top of the [`skills`](https://github.com/vercel-labs/skills) package.

```bash
npx skills-ui            # global skills (default)
skills-ui -l             # project skills of the current directory
skills-ui -g -l          # both, with a scope switcher in the UI
skills-ui --no-open -p 4321
```

The command starts a server on `127.0.0.1`, prints a one-time `?t=<token>` URL and opens it in the browser.

Requires Node.js 24 or newer. See the [repository](https://github.com/favasconcelos/skills-ui#readme) for architecture, the security model and development instructions.
