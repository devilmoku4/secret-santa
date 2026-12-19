# Santa's Secret App

A single-purpose Secret Santa app. There are no events, event dates, invitations, player dashboards, public registration, wishlists, notifications, or email delivery.

## Stack
- Next.js App Router (JavaScript)
- MongoDB + Mongoose
- Framer Motion dependency retained for future UI polish; Lucide React icons
- HTTP-only cookie sessions

## Flow
1. The predefined host signs in at `/admin` using `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. The host adds players (name + email). Each player receives a unique 4-digit access key shown once to the host for manual sharing.
3. Once at least two active players are added, the host starts the draw. The draw runs once and creates a one-to-one assignment with no self-assignment.
4. Players sign in at `/login` using their email and access key.
5. On first visit after the draw, a player scratches the card. The server persists the reveal timestamp and returns only that player's recipient name.
6. On later logins, the same recipient name is shown directly.

The host can manage the player list and start the draw, but there is no API or UI for the host to inspect assignments.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set the MongoDB URI and private admin credentials.
4. Run `npm run dev` and open `http://localhost:3000`.

## Important security notes
The 4-digit access key is stored as plaintext to preserve the requested simple manual-sharing flow. A four-digit key has only 9,000 possible values and is not suitable as a strong password. Use this app only in a trusted, limited group; do not expose it publicly without adding a stronger credential or a secure hashed-key workflow and persistent rate limiting. The current login throttling is in-memory and resets on server restart. Admin password comparison uses environment variables; use a long unique password and HTTPS in deployment.

The draw lock prevents ordinary duplicate starts, but this lightweight MVP does not use a MongoDB transaction. Back up the database before running a real draw. Do not delete or reset assignment/state collections after the draw.
