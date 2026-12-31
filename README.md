# Learning Ham Radio

Study for the US amateur radio Technician license with ten weeks of short lessons, simulated radio exercises and practice exams. You can work through the [course](docs/course.md) without a radio or an app account.

## Run locally

Install [Node.js 24](https://nodejs.org/) with npm. The project pins the exact version in [.nvmrc](.nvmrc).

```sh
git clone https://github.com/clintoncrick/learning-ham-radio.git
cd learning-ham-radio
npm ci
npm run dev
```

Open the local URL Vite prints, usually [localhost:5173](http://localhost:5173/). Progress stays in that browser. For an offline build, see [Preview and test](CONTRIBUTING.md#preview-and-test).

## Cloudflare hosting

The [hosted pilot](https://learning-ham-radio.clint-crick.workers.dev/) runs on Cloudflare Workers and requires an invitation. The [hosting guide](docs/HOSTING.md) covers deployment and phone installation. [Google sign-in, sync and reminders](docs/ACCOUNTS-AND-REMINDERS.md) are optional.

## Contributing

See [Contributing](CONTRIBUTING.md) for tests and [Adding a radio](docs/radio-profiles.md) for keypad simulations.

[MIT code license](LICENSE) · [Teaching materials](CONTENT-LICENSE.md) · [Sources and exceptions](ATTRIBUTION.md) · [Security](SECURITY.md)
