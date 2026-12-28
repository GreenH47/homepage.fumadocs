# Green Huang’s homepage and technical notes

[My homepage](https://greenhuang.com/) and [blog](https://greenhuang.com/docs) run on Next.js and Fumadocs.

## Requirements

- Git
- Node.js 24.24.0 or later in the 24.x series (see [`.nvmrc`](.nvmrc))
- pnpm 10.34.10 (pinned in [`package.json`](package.json))

## Run locally

If you use Corepack, run `corepack enable pnpm` once.

```sh
git clone https://github.com/GreenH47/homepage.fumadocs.git
cd homepage.fumadocs
pnpm install --frozen-lockfile
pnpm dev
```

Open the [homepage](http://localhost:3000) or [blog](http://localhost:3000/docs). Press `Ctrl+C` to stop the server.
