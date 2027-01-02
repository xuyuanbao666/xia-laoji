<h1 align="center">Xia Laoji</h1>

<p align="center">Log meals and review daily nutrition totals with a React Native app and an Express API.</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/xia-laoji/releases/tag/v1.0.4">Android build</a> &nbsp;·&nbsp; <a href="docs/API.md">API notes</a> &nbsp;·&nbsp; <a href="https://github.com/xuyuanbao666/xia-laoji/actions/workflows/server-checks.yml">Server checks</a> &nbsp;·&nbsp; <a href="README.md">简体中文</a>
</p>

<p align="center">
  <img src="docs/readme/record-flow.svg" width="100%" alt="A mobile meal entry passes through the records API. Daily summaries use the stored records. Bars are illustrative.">
</p>

## Choose a starting point

The [Android v1.0.4 release](https://github.com/xuyuanbao666/xia-laoji/releases/tag/v1.0.4) includes `app-release.apk`. Account creation, sign-in and food lookup need an available server. The installed APK can use a different endpoint from a new development build.

For a code walkthrough, start with the [meal entry screen](mobile/src/screens/RecordScreen.tsx), follow [record requests](mobile/src/services/record.ts) into [Express](server/src/routes/record.ts) and inspect the [daily summary logic](server/src/services/recordService.ts). Values depend on the food records and portions entered.

## Start a development server

Use Node.js 22 as in CI and a separate MongoDB development database. From the repository root, run the following commands.

```sh
cd server
npm ci
```

Copy [the example configuration](server/.env.example) to `server/.env` if the file does not already exist. Set `MONGODB_URI` and a private `JWT_SECRET`. Check for an existing `MONGO_URL`, which takes precedence in the server. Email verification also requires `SMTP_USER`, `SMTP_PASS` and a working SMTP host with STARTTLS on port 587.

Start with `npm run dev`. Visit <http://127.0.0.1:3000/health> to confirm the process responds. Test mail delivery separately using test accounts.

> [!WARNING]
> The [seed script](server/src/scripts/seedFoods.ts) clears the food collection before inserting sample entries. It reads `MONGODB_URI`. Use it only on a disposable test database. It is not a normal startup step.

## Connect Android

Check [API_BASE_URL](mobile/src/services/api.ts) before rebuilding. A debug build on the default Android emulator can reach a host development server at `http://10.0.2.2:3000/api`. A physical device needs a reachable server address. Use HTTPS for deployment.

Install the React Native Android prerequisites, including SDK 34. In a new terminal at the repository root run the following commands.

```sh
cd mobile
npm ci
npm start
```

Run `npm run android` from another terminal in `mobile/`. The repository includes an Android project. It does not include a native iOS project.

## Check the API contract

The server mounts [authentication](server/src/routes/auth.ts), [users](server/src/routes/user.ts), [foods](server/src/routes/food.ts) and [records](server/src/routes/record.ts). For example, use `GET /api/users/me` for the current user and `GET /api/records/daily/:date` for daily totals. Some older client helpers refer to routes that the server does not mount. Check the [entry point](server/src/app.ts) before integrating them.

Run `npm run build` and `npm test -- --ci --runInBand` in `server/`. The [mobile workflow](https://github.com/xuyuanbao666/xia-laoji/actions/workflows/mobile-checks.yml) runs service tests and TypeScript checks.

Use synthetic records in examples and reports. Keep credentials out of the repository. See [security notes](docs/SECURITY.md) for deployment and rotation.

## License

The original mobile client code and project documentation use the [MIT License](LICENSE). The original backend code under `server/` retains the [ISC License](server/LICENSE) declared in its [package manifest](server/package.json).

Food datasets, personal meal records and external service content are outside this software grant. Third-party dependencies and Gradle Wrapper retain their own terms.

The [third-party notice](mobile/android/app/src/main/assets/THIRD-PARTY-NOTICES.txt) lists Android components, license texts and Gradle Wrapper provenance. New builds include it under `assets/` in the APK. For older builds, keep the notice distributed alongside the release.
