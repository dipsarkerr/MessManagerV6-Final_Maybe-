# MessMate - Mess Management System

A university CSE practicum project. MessMate keeps the accounts of a shared mess in one place:
members, daily meals, meal costs, deposits, the monthly meal rate and weekend polls.

**Stack:** MongoDB (Mongoose), Express, React (Vite), Node. Styling: Tailwind CSS + daisyUI. Login: JWT + bcrypt.

## Setup

You need Node.js 20.19 or newer and a running MongoDB (MongoDB Compass can show the data).

```bash
npm install            # tools for the root folder
npm run install:all    # server and client packages
```

Copy `messmate-server/.env.example` to `messmate-server/.env` and `messmate-client/.env.example` to
`messmate-client/.env`, then change the values if needed.

```bash
npm run seed           # demo data. WARNING: first deletes everything in the MONGO_URI database
npm run dev            # starts server (port 5000) and client (port 5173)
```

Open http://localhost:5173

## Environment variables

| File | Name | Meaning |
|---|---|---|
| server | `PORT` | Port of the API (5000) |
| server | `MONGO_URI` | MongoDB address with the database name |
| server | `JWT_SECRET` | Long random text that signs the login tokens |
| server | `CLIENT_URL` | Address of the React app (allowed by CORS) |
| client | `VITE_API_URL` | Address of the API, ending in `/api` |

## Password rules

A new password needs 8 to 72 characters, with at least one letter and one number. The browser
shows the rules while typing, and the server checks them again (`messmate-server/utils/validate.js`).
The demo accounts were made by the seed script, so they still sign in with `123456`.

## Demo logins (password `123456`)

| Who | Email |
|---|---|
| Manager | rahim@example.com |
| Member | karim@example.com |
| Waiting for approval | tania@example.com, imran@example.com |

Invitation code of Green View Mess: `GREEN888`

## Folders

```
messmate-server/
  index.js        starts the server
  config/         MongoDB connection
  models/         Mongoose models
  routes/         addresses of the API, one file per resource
  middleware/     requireAuth, requireMessMember, requireManager, error handler
  controllers/    what each address does
  services/       monthCalc.js (meal rate, cost, balance), polls, notifications
  seed/           demo data
messmate-client/src/
  Routes/         all pages and the login check
  Layout/         public layout, and the mess layout with sidebar and top bar
  providers/      logged-in user and open mess (React Context)
  hooks/          useAuth, useMess, useFetch, useForm
  api/            one function per API address
  components/     small parts used on many pages
  pages/          one folder per page
```

## Membership rule

A person can be an ordinary member of only one mess at a time, and must leave it to join another.
They can also create and manage any number of messes. The check is `isMemberElsewhere` in
`messmate-server/services/memberService.js`.

## Month calculation (`messmate-server/services/monthCalc.js`)

- Meal units: full = 1, half = 0.5, none = 0. Guest meals are added to the host member.
- Meal rate = total meal cost / total units. With 0 units it is "Not available".
- Cost = member's units x meal rate
- Balance = deposits + adjustments - cost. Every month is calculated on its own.

Example: meal cost ৳30,000 and 600 units give a rate of ৳50. A member with 45 units costs ৳2,250.
With ৳3,000 deposits the balance is ৳750.

## API

All addresses start with `/api`. Except for the first three, every request needs the header
`Authorization: Bearer <token>`. Errors look like `{ "message": "..." }`.

| Method | Address | Who | What |
|---|---|---|---|
| POST | `/auth/register` | everyone | Create an account |
| POST | `/auth/login` | everyone | Sign in |
| POST | `/auth/forgot-password` | everyone | Demo message only |
| GET | `/auth/me` | user | Logged-in user |
| PATCH | `/auth/profile`, `/auth/password` | user | Edit profile, change password |
| GET, POST | `/messes` | user | My messes, create a mess |
| GET, POST | `/join-requests` | user | My requests, ask to join with a code |
| GET | `/notifications`, `/notifications/unread-count` | user | Own notifications |
| PATCH | `/notifications/read-all`, `/notifications/:id/read` | user | Mark as read |
| DELETE | `/notifications/:id` | user | Delete one |

The next addresses start with `/messes/:messId`.

| Method | Address | Who | What |
|---|---|---|---|
| GET | `/` | member | Mess details |
| PATCH, DELETE | `/` | manager | Edit, delete the mess |
| GET | `/months`, `/summary?month=` | member | Months with records, month calculation |
| POST, DELETE | `/invite` | manager | New code, revoke code |
| POST | `/transfer` | manager | Make another member the manager |
| POST | `/leave` | member | Leave (not possible for the manager) |
| GET | `/requests` | manager | Pending join requests |
| PATCH | `/requests/:requestId` | manager | Approve or reject |
| GET | `/members?month=` | member | Member list |
| POST | `/members` | manager | Add a member |
| DELETE | `/members/:userId` | manager | Remove a member |
| PATCH | `/members/:userId/meal-on` | manager, or self | Meal on/off |
| GET | `/members/:userId/history?month=` | manager, or self | Meals and deposits |
| GET | `/meals/day?date=`, `/meals/history?month=` | member | One day, all days of a month |
| PUT | `/meals/day` | manager | Save the whole day |
| GET | `/bazar?month=&date=&purchaser=` | member | Meal cost list |
| POST, PATCH, DELETE | `/bazar`, `/bazar/:id` | manager | Add, edit, delete |
| GET | `/schedule` | member | Bazar schedule |
| POST | `/schedule`, `/schedule/auto` | manager | Assign one day, auto-assign 2 weeks |
| PATCH, DELETE | `/schedule/:id`, `/schedule/:id/done` (PATCH only) | manager | Edit, delete, mark as done |
| GET | `/deposits?month=`, `/adjustments?month=` | member | Members get only their own |
| POST, PATCH, DELETE | `/deposits`, `/deposits/:id` | manager | Add, edit, delete |
| POST, PATCH, DELETE | `/adjustments`, `/adjustments/:id` | manager | Add, edit, delete |
| GET | `/polls` | member | Polls (drafts only for the manager) |
| POST | `/polls/:id/vote` | member | Vote or change the vote |
| POST | `/polls`, `/polls/:id/publish`, `/polls/:id/close` | manager | Create, publish, close |
| DELETE | `/polls/:id` | manager | Delete a draft or closed poll |
