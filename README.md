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

The contact form sends email with Resend. To enable it:

1. Verify a domain you own in [Resend](https://resend.com/domains).
2. Create a Resend API key.
3. Set these environment variables locally in `.env` and in Vercel's **Production** environment:
   - `RESEND_API_KEY`: your Resend API key.
   - `CONTACT_FROM_EMAIL`: a sender address on a domain verified in Resend (for example, `contact@example.com`). Resend rejects messages from unverified sender domains.
   - `CONTACT_TO_EMAIL`: your inbox address. Contact messages are sent here, and the sender's address is set as the reply-to.
4. Redeploy after setting the Vercel environment variables.

Never commit `.env` or put the API key in client-side code. If a submission reaches the error page, confirm all three variables are set for the deployed Vercel environment, then check the Vercel function logs and Resend dashboard for the rejection reason.
