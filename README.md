<div align="center">
<h3>Notes</h3>
<p>Minimal self hosted single-login markdown notes app.</p>
</div>

<img src=".github/assets/screenshot.png">

<br>

## Features

- Markdown rendering
- Vim editing
- Keybinds for all features
- Read-only note sharing
- Favorites and archiving
- Ergonomic mobile UI

## Deploy

```
ghcr.io/jesperkha/notes:latest
```

Required environment variables:

- `DATABASE_URL`: URL to postgres database
- `PASSWORD`: App password

## Run locally

```sh
# Generate env vars
# https://github.com/echo-webkom/cenv
cenv fix

# Run database
docker compose up -d

# Run migrations and app
pnpm i
pnpm db:migrate
pnpm dev

# Optional seeding
pnpm db:seed
```
