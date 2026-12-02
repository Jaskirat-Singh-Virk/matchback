# MatchBack

Smart lost and found for campuses: people post lost or found items, MatchBack ranks the most likely matches, and a found item is returned only after the claimant answers a hidden ownership question that the finder approves.

**What makes it different**
- **Match scoring:** every lost item is scored against every open found item (category, description similarity, location, date proximity) and shown as a ranked percentage with reasons.
- **Ownership check:** the finder sets a question and a hidden answer. The answer never leaves the server. Claims show whether the typed answer matches, and the finder makes the final decision.
- **Privacy:** the finder's email is shared only after a claim is approved.

## Tech stack
MongoDB Atlas, Mongoose, Express, React (Vite), Node.js, Tailwind CSS, JWT, React Router

## Run locally
1. **Backend:** open `server`, copy `.env.example` to `.env`, fill in `MONGO_URI`, `JWT_SECRET` and `JWT_REFRESH_SECRET`, then `npm install` and `npm run dev` (http://localhost:5000).
2. **Frontend:** open `client`, copy `.env.example` to `.env`, then `npm install` and `npm run dev` (http://localhost:5173).
3. Optional demo data: `npm run seed` inside `server` (logins `asha@demo.com` and `ravi@demo.com`, password `demo1234`).

## Requirement checklist
| # | Requirement | Where |
|---|---|---|
| 1 | Multiple components | `client/src/components`, `client/src/pages` |
| 2 | Responsive design | Tailwind breakpoints, mobile menu in `Navbar.jsx`, responsive card grids |
| 3 | Tailwind CSS | `tailwind.config.js`, `index.css`, all components |
| 4 | Fetch API | `client/src/api.js` |
| 5 | Error handling | `api.js`, `ErrorMessage.jsx`, `server/middleware/error.js`, try/catch in routes |
| 6 | Props and state | `ItemCard`, `MatchCard`, `ClaimForm`, `TypeBadge`; `useState` in pages |
| 7 | Conditional rendering | Lost/found badges, owner-only panels, claim form, returned banner, empty/loading states |
| 8 | React Router + protected routes | `App.jsx`, `ProtectedRoute.jsx` |
| 9 | Forms and validation | `Login`, `Register`, `PostItem` (extra fields for found items), `ClaimForm` |
| 10 | Hooks / Context | `AuthContext`, `useFetch`, `useDebounce`, `useState`, `useEffect`, `useCallback`, `useMemo` |
| 11 | REST API | `server/routes/auth.js`, `items.js`, `claims.js` |
| 12 | Environment variables | `server/.env`, `client/.env` (git-ignored), `.env.example` files |
| 13 | MongoDB | Filtering, regex search, populate, bulk updates |
| 14 | MongoDB Atlas | `server/config/db.js` using `MONGO_URI` |
| 15 | Mongoose schemas | `User`, `Item`, `Claim` models (validation, refs, hooks, unique index) |

## API
| Method | Endpoint | Notes |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public (rate limited) |
| POST | /api/auth/refresh, /api/auth/logout | refresh cookie |
| GET | /api/auth/me | logged in |
| GET, POST | /api/items | list with filters, create |
| GET, DELETE | /api/items/:id | detail, delete (owner) |
| GET | /api/items/:id/matches | ranked matches (owner) |
| POST, GET | /api/items/:id/claims | submit claim, list claims (finder) |
| GET | /api/claims/mine | my claims |
| PATCH | /api/claims/:id | approve or reject (finder) |

## Security
| Feature | How it works | Where |
|---|---|---|
| Password hashing | bcrypt with a random salt per password and a configurable cost factor (`BCRYPT_ROUNDS`, default 12). Passwords are never returned by queries. | `server/models/User.js` |
| Access token | JWT that expires in 15 minutes, sent in the `Authorization` header and kept only in memory on the client | `server/utils/tokens.js`, `client/src/api.js` |
| Refresh token | JWT that lasts 7 days, sent as an HttpOnly cookie, stored in MongoDB only as a SHA-256 hash, and rotated on every use (an old token cannot be reused) | `server/routes/auth.js`, `server/models/RefreshToken.js` |
| Silent refresh | When an access token expires, the client calls `/api/auth/refresh` once and repeats the failed request | `client/src/api.js` |
| Rate limiting | 1000 requests per 15 minutes per IP on the API, and only 10 failed login or register attempts per 15 minutes | `server/middleware/rateLimiters.js` |
| Other | Helmet security headers, CORS limited to `CLIENT_URL`, logout deletes the session | `server/app.js` |

## Docker
Needs Docker Desktop. Create `server/.env` first, then from the project root:
```bash
docker compose up --build
```
Open http://localhost:3000. nginx serves the React build and forwards `/api` to the Express container. Stop with `docker compose down`.

## Deployment
- **Backend on Render:** Web Service, root directory `server`, build command `npm install`, start command `npm start`, health check path `/api/health`.
- **Frontend on Vercel:** root directory `client`, framework Vite, environment variable `VITE_API_URL=/api`. `client/vercel.json` forwards `/api` to the Render service so the cookie stays first-party.
- Render environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL` (the Vercel address), `COOKIE_SECURE=true`, `COOKIE_SAMESITE=none`, `TRUST_PROXY=2`.

## Roadmap
Admin moderation, image upload, email notifications, deployment.
