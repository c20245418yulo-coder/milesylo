# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## Contact form email setup

The contact form sends messages through Resend from the server-side Vercel function. Configure these environment variables in the Vercel project settings for each environment you deploy:

- `RESEND_API_KEY`: a Resend API key. Keep it server-side; never expose or commit it.
- `CONTACT_FROM_EMAIL`: the sender address Resend should use, such as `contact@your-domain.com`. The address's domain must be verified in Resend.
- `CONTACT_TO_EMAIL`: the inbox receiving submissions. Set this to `c20245418.yulo@csav.edu.ph`.

Verify a domain you own in [Resend](https://resend.com/domains), then use a sender address on that verified domain. After adding or changing the variables in Vercel, redeploy the site. The visitor's email is included as Reply-To, and a successful page is shown only after Resend returns an accepted email ID.
