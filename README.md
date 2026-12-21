# FirestoreSheets

A spreadsheet-style explorer for Cloud Firestore.

I built FirestoreSheets as a personal developer tool. When I was building apps on Firestore, I wanted to scan a collection across many documents, compare fields, and inspect nested data without opening documents one by one.

FirestoreSheets puts documents in rows and fields in columns. You can search and filter the table, reorder columns, inspect nested values and subcollections, and open document references. The explorer also supports inline edits, bulk actions, a schema panel, and CSV or JSON export.

Built with TypeScript, Next.js, React, Tailwind CSS, TanStack Table, and Zustand. The server uses the Firebase Admin SDK or Firestore REST API, depending on how you connect. NextAuth handles Google sign-in.

## Run locally

Use Node.js 24 and a Firebase project with Cloud Firestore enabled. A test project with sample records is enough to explore the app.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create a local `.env.local` file with a random `SECRET_COOKIE_PASSWORD` of at least 32 characters before connecting. Choose either connection method.

- **Service Account JSON** uses a credentials file from a service account with access to the Firestore project. Use read-only access for browsing and exporting.
- **Google sign-in** uses your Google account's access. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` from an OAuth web client, `NEXTAUTH_URL=http://localhost:3000`, and a random `NEXTAUTH_SECRET`. Register `http://localhost:3000/api/auth/callback/google` as the client's redirect URI.

Keep credentials and `.env.local` out of source control. Restart the dev server after setting environment variables.

Run `npm run build` for a production build. The [Dockerfile](Dockerfile) packages the standalone Next.js server. The current build is blocked by an undefined `collectionId` in the [bulk documents route](src/app/api/documents/%5BcollectionId%5D/bulk/route.ts).

## Example workflow

Create a collection called `orders` in a test database and add a few documents with fields like these.

| Document ID | status | total |
| --- | --- | ---: |
| order-101 | pending | 24 |
| order-102 | shipped | 48 |
| order-103 | pending | 15 |

Connect the project, open **orders**, and filter **status** to **pending**. The table should show `order-101` and `order-103`. Open **Schema** to inspect the fields, then use **Export** to download the filtered rows.

## Checks

Run `npm run lint` for ESLint. The repository includes two lightweight SDK checks. `node test-firestore-oauth.js` checks whether the SDK exposes its default-credentials helper. `node test-firestore.js` uses dummy credentials and currently reports an initialization error. Use the example above with a test project to verify the connection, document browsing, filtering, and export end to end.
