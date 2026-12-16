# LibApps customizations

This repository houses customizations and workflows for the University of Arizona Libraries Springshare/LibApps instance. It is used for the purpose of version controlling assets and templates in a system that does not support version control. Assets (CSS/JS/images) are deployed to an S3 bucket for use in LibApps, while HTML templates are tracked solely for version control purposes.

## Project Structure

This project uses [Vite](https://vite.dev/) as its build and development tool.

```text
ualibraries-libapps/
├── src/
│   ├── main.js
│   └── global_styles.css
├── html/
|   |–– global_footer.html
|   |–– global_header.html
|   |–– libanswers
|   |–– libcal
|   └── libguides
|       |–– az_database
|       └── groups           # Directories for group-specific HTML
├── helper.js                # Helper functions to load local html files to the mount points
├── package.json
├── proxy-list.js            # Fetch live Springshare pages for local development
├── README.md
└── vite.config.js
```

### Global, system, and group assets

LibApps supports system & group styles. Springshare also supplies default styles for their apps, but we are intentionally excluding these styles (using JavaScript) in order to reduce the amount of CSS customizations that are required, and to depend directly on default Arizona Bootstrap styles.

#### System styles

**System** styles apply to all content within a given app (LibCal, LibAnswers, or LibGuides).
System styles are housed in the `ualibraries-libapps/src/<app_name>` folder, and are prefixed with the system's name.
For example, LibGuides system styles would be housed in:

```txt
ualibraries-libapps/
├── src/
|   |–– libanswers
|   |–– libcal
|   └── libguides
|       └── libguides_styles.css
```

#### Group styles

**Group** styles only apply to content that belongs to that specific group.
Group styles are housed in the `ualibraries-libapps/src/<app_name>/groups` folder, and follow the naming convention: `group__group-name.css`.
For example, group styles for a groups titled "Special Collections" and "HSL" within LibGuides would be housed in:

```txt
ualibraries-libapps/
├── src/
|   |–– libanswers
|   |–– libcal
|   └── libguides
|       └── groups
|           └── group__special-collections.css
|           └── group__hsl.css
```

#### Global styles

**Global** styles apply to all systems across LibApps. LibApps does not support truly "global" styles that apply to all content within LibApps. For our own purposes, we identify "global" styles as styles we are utilizing across LibApps.
Global styles are housed in the `ualibraries-libapps/src` folder, and are prefixed with `global_`.

For example:

```txt
ualibraries-libapps/
├── src/
|   └── global_styles.css
```

## Local development

### Before you begin

- Node.js version 22.12+ is required (upgrade your `node` version if necessary)

### How to use Vite in this repo

Install dependencies:

```bash
npm install
```

Start the local development server (hot reload enabled):

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

This command bundles `src/main.js` to:

```txt
dist/ualibraries-libapps.css
dist/ualibraries-libapps.js
```

Use it on external pages with:

```html
<link
  rel="stylesheet"
  href="https://<your-bucket-or-host>/ualibraries-libapps.css"
/>
<script src="https://<your-bucket-or-host>/ualibraries-libapps.js"></script>
```

Deploy production artifacts and image assets in one command (uploads files in `dist/` and `images/`):

```bash
npm run deploy
```

This runs `npm run build` and then:

```bash
aws s3 sync dist s3://ualibraries-libapps-dev
aws s3 sync images s3://ualibraries-libapps-dev/images
```

## Visual regression testing with Playwright

Visual snapshot tests are configured in `tests/visual.spec.js`.

Install Playwright browsers (first time only):

```bash
npx playwright install chromium
```

Create or update baseline snapshots:

```bash
npm run test:visual:update
```

Run visual regression checks against existing snapshots:

```bash
npm run test:visual
```

Open the HTML report after a run:

```bash
npm run test:visual:report
```

## CircleCI workflows

This repository includes two CircleCI workflows in `.circleci/config.yml`.

### 1) deploy_on_main (push-triggered)

The workflow starts with `run_visual_regression_tests`:

- `npm ci`
- install Playwright Chromium
- download baseline snapshots from `s3://$S3_BUCKET/$SNAPSHOT_PREFIX`
- run `npm run test:visual`
- send Slack notification on pass/fail
- store `playwright-report` and `test-results` as build artifacts

After that, the workflow branches:

- Pass path: `build_and_deploy_auto` runs automatically.
- Fail path: `approve_visual_regression_failure` requires manual approval, then `build_and_deploy_after_approval` runs.

The `build_and_deploy` job does:

- `npm ci`
- `npm run build`
- deploy `dist/` and `images/` to S3
- install Playwright Chromium
- update visual snapshots (`npm run test:visual:update`)
- upload updated snapshots to S3

### 2) daily_visual_regression (scheduled)

Runs daily at `0 12 * * *` (12:00 UTC).
This workflow runs `run_visual_regression_tests` with the `slack-notification` context.

## Updating Vite and related dependencies

This project currently relies on Vite via `devDependencies`.

Check what is out of date:

```bash
npm outdated
```

Update within allowed semver ranges in `package.json`:

```bash
npm update
```

Update a specific package to the latest version:

```bash
npm install vite@latest --save-dev
```

If you want to bump all dependencies (including major versions), use `npm-check-updates`:

```bash
npx npm-check-updates -u
npm install
```

After updates, verify everything still works:

```bash
npm run dev
npm run build
```

## How vite.config.js works

The Vite config in this repo does two things during local development:

1. Proxies a small set of Springshare resource paths directly to their upstream host.
2. Uses custom middleware to fetch and transform LibGuides HTML before serving it locally.

### 1) Vite server proxy rules

Springshare pages request some resources from root-relative URLs. Without proxying them, local development pages can load with missing styles/scripts or broken interactions. In [vite.config.js](vite.config.js), `server.proxy` forwards these paths:

| Path | Upstream host | Needed by |
| --- | --- | --- |
| `/process` | sandbox | A-Z databases page |
| `/web` | sandbox | A-Z databases page |
| `/lookfeel.css` | sandbox | A-Z databases page |
| `/srch_process_cs.php` | production | guide search page |
| `/ereserves/process/list` | production | E-Reserves (Course Ebooks) page |

### 2) Custom middleware request flow

The `LibApps middleware` in [vite.config.js](vite.config.js) runs on each incoming request and checks it against the prefixes configured in [proxy-list.js](proxy-list.js). A prefix matches when the request is exactly the prefix or continues with `/` or `?`, so a shorter prefix never swallows a longer one (`/db` does not match a request for `/db-sandbox`).

Each entry maps a local prefix to an upstream page, for example:

- `/db-sandbox` -> sandbox A-Z databases page
- `/db` -> production A-Z databases page
- `/lg-search-with-filters` -> production guide search page
- `/lg-guide-er` -> production E-Reserves (Course Ebooks) page

If a prefix matches, the middleware:

1. Builds the upstream URL from the matching target. Whatever the request carries beyond the prefix is appended to the target's path, and query params on the target act as defaults that the request can override.
2. Fetches the upstream HTML.
3. Rewrites links pointing back at the same upstream page to use the local prefix instead, so navigation stays inside the local shell. Matching ignores the target's query string, so links carrying their own params (search terms, facets, pagination) are rewritten too.
4. Removes the old header/footer (`#header_ua`, `#header_site`, `#footer_site`, `#ualibraries-banner`, `footer.footer`).
5. Removes the deployed LibApps CSS/JS so it does not conflict with the local versions.
6. Injects local mount points (`#ualibraries-header`, `#ualibraries-footer`).
7. Appends `<script type="module" src="/helper.js"></script>` and `<script type="module" src="/src/main.js"></script>` so local helper logic and styles run.
8. Returns transformed HTML to the browser.

If no prefix matches, the middleware calls `next()` so normal Vite handling continues.

### Why this setup is useful

It lets you develop local front-end customizations against live/sandbox LibApps HTML while still using Vite's dev server and module workflow.

## Template mappings

Custom guide layout name (in Libguides prod) | saved html template
--- | ---
UAL Tab Nav | html/libguides/page_layout__tabnav.html
UAL Side Nav - No Profile Box | html/libguides/page_layout__sidenav__without_profile.html
UAL Side Nav - Automatic Profile Box | html/libguides/page_layout__sidenav__with_profile.html
TeSS Dev \| Individual Profile | html/libguides/page_layout__individual_profile.html
UAL Subject Landing Page | html/libguides/page_layout__subjects_landing.html
Revised Subject Page | html/libguides/page_layout__individual_subject.html
TeSS Dev \| Profile Landing | html/libguides/page_layout__profile_landing.html
TeSS Dev \| Search Page | html/libguides/page_layout__search.html