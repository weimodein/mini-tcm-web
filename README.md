# Mini Test Case Manager: Web

The web app for managing components, their test cases and simulated test runs. It is built with Next.js and gets its data from [mini-tcm-api](https://github.com/<github-account>/mini-tcm-api).

## What you need

- Node.js 20.9 or newer, which includes npm
- [mini-tcm-api](https://github.com/<github-account>/mini-tcm-api), set up and running

The project uses Next.js 16.5.3, React 19.3.1, TanStack Query and shadcn/ui. npm installs them for you.

## Setup

1. Get the code and install the packages:

   ```bash
   git clone https://github.com/<github-account>/mini-tcm-web.git
   cd mini-tcm-web
   npm install
   ```

2. Create your settings file:

   ```bash
   cp .env.local.example .env.local
   ```

   It holds the API address, `http://localhost:8000/api`. Change it only if your API runs somewhere else.

## Run it

First start the API: `php artisan serve` and `php artisan queue:work`, as its README explains. Then, in this folder:

```bash
npm run dev
```

Open `http://localhost:3000`. Use exactly this address, because the API only accepts requests from it.

## What you can do

- Add, edit and delete components.
- Add, edit and delete test cases, and approve or reject them.
- Filter test cases by status.
- Run tests on a component's approved test cases, and watch the result update.

The home page opens the Dashboard, which only has a heading for now. Choose **Components** in the sidebar to start.

Test run results are random on purpose. No real tests are run.

## Common problems

**"Couldn't load components"**
Check that `php artisan serve` is running, that you opened `http://localhost:3000`, and that `.env.local` exists. Restart `npm run dev` after you change `.env.local`.

**A run stays on "queued"**
The queue worker is not running. Start `php artisan queue:work` in `mini-tcm-api`.
