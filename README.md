# MatchBack

Smart lost and found for campuses: people post lost or found items, MatchBack ranks the most likely matches, and a found item is returned only after the claimant answers a hidden ownership question that the finder approves.

**What makes it different**
- **Match scoring:** every lost item is scored against every open found item (category, description similarity, location, date proximity) and shown as a ranked percentage with reasons.
- **Ownership check:** the finder sets a question and a hidden answer. The answer never leaves the server. Claims show whether the typed answer matches, and the finder makes the final decision.
- **Privacy:** the finder's email is shared only after a claim is approved.

## Tech stack
MongoDB Atlas, Mongoose, Express, React (Vite), Node.js, Tailwind CSS, JWT, React Router

## Run locally
1. **Backend:** open `server`, copy `.env.example` to `.env`, fill in `MONGO_URI` and `JWT_SECRET`, then `npm install` and `npm run dev` (http://localhost:5000).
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
| POST | /api/auth/register, /api/auth/login | public |
| GET | /api/auth/me | logged in |
| GET, POST | /api/items | list with filters, create |
| GET, DELETE | /api/items/:id | detail, delete (owner) |
| GET | /api/items/:id/matches | ranked matches (owner) |
| POST, GET | /api/items/:id/claims | submit claim, list claims (finder) |
| GET | /api/claims/mine | my claims |
| PATCH | /api/claims/:id | approve or reject (finder) |

## Roadmap
Admin moderation, image upload, email notifications, deployment.
