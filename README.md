# ShopEase: E-commerce Mobile App

A cross-platform shopping app for Android and iOS, built with **React Native (Expo) + TypeScript**, **Redux Toolkit + RTK Query**, **React Navigation**, **Stripe**, and a **Node.js/Express + MongoDB** REST API with JWT auth.

Features: product catalog with search, category filters and sorting, infinite scrolling, product details, wishlist, cart (optimistic updates, saved offline), Stripe checkout, order history with status tracking, and push notifications for order updates.

---

## Run it

You need Node 20+ and the Expo Go app on your phone (or an Android emulator / iOS simulator).

```bash
# 1. API
cd server
npm install
npm run dev            # http://localhost:4000, in-memory data, demo user ready

# 2. App (new terminal, project root)
npm install
cp .env.example .env   # set EXPO_PUBLIC_API_URL to http://<your-computer-LAN-IP>:4000
npx expo start         # scan the QR code with Expo Go
```

Sign in with **Use demo account** (`demo@shopease.dev` / `demo123`) or create an account.

Optional extras:

| Want | Do |
|---|---|
| Data that survives restarts | Set `MONGODB_URI` in `server/.env` (local MongoDB or a free Atlas cluster). |
| Real Stripe payment sheet | Put a Stripe **test** secret key in `server/.env` and the matching publishable key in `.env`. Pay with card `4242 4242 4242 4242`. Without keys, checkout runs in test mode and skips the card sheet. |
| Remote push notifications | Run `npx eas-cli init` (adds an EAS project id), then make a development build (`npx eas-cli build --profile development`). Expo Go shows a local notification instead. |

Tests and checks:

```bash
npx tsc --noEmit          # app type-check
cd server && npm test     # API integration tests (auth, catalog, cart, wishlist, checkout, orders)
```

---

## Architecture

```mermaid
flowchart LR
  subgraph App["React Native app (Expo)"]
    UI[Screens & components] -->|hooks| RTKQ[RTK Query cache]
    UI --> Auth[auth slice]
    RTKQ -->|fetchBaseQuery + JWT header| HTTP
    Auth -.persist.-> AS[(AsyncStorage)]
    RTKQ -.cart snapshot.-> AS
    UI --> Stripe[Stripe PaymentSheet]
  end
  HTTP --> API
  subgraph Server["Node.js / Express"]
    API[Routes: auth, products, cart, wishlist, orders] --> Store{Store interface}
    Store --> Mongo[(MongoDB)]
    Store --> Mem[(In-memory)]
    API --> StripeAPI[Stripe API]
    API --> Push[Expo push service → FCM / APNs]
  end
```

### Folder structure

```
src/
  App.tsx                 Providers (Redux, Stripe, SafeArea) + restore session on launch
  config.ts               API URL and Stripe key from .env
  app/store.ts            configureStore: auth slice + RTK Query reducer/middleware
  api/baseApi.ts          createApi, JWT header, auto sign-out on 401
  features/
    auth/                 authSlice (token + user), login/register endpoints and screens
    products/             infinite product query, list screen (FlatList tuning), detail screen
    cart/                 cart endpoints with optimistic updates, offline persistence, checkout
    wishlist/             optimistic toggle
    orders/               payment intent, place order, history, status timeline
    profile/
  navigation/             root stack (auth vs signed-in) + bottom tabs, typed params
  services/               AsyncStorage helpers, session restore, push notifications
  ui/                     Button, TextField, QuantityStepper, EmptyState, theme, formatters
server/src/
  app.ts                  Express app (routes + error handler)
  routes/                 auth, products, cart, wishlist, orders
  store/                  memoryStore + mongoStore behind one Store interface
  payments.ts             Stripe wrapper with a test-mode fallback
  push.ts                 sends pushes through Expo's push API
```

The app is organised **by feature**, not by file type. Each feature owns its API endpoints, screens and components, so a change to the cart touches one folder.

---

## How the key parts work

### 1. State: Redux Toolkit for client state, RTK Query for server state

- **Client state** (who is signed in) lives in a small `authSlice`.
- **Server state** (products, cart, wishlist, orders) lives in the **RTK Query cache**. Components call hooks like `useGetCartQuery()`; RTK Query fetches, caches, de-duplicates requests and refetches when data is invalidated.
- One `createApi` in `api/baseApi.ts`; each feature adds endpoints with `injectEndpoints`, so all features share one cache and one middleware.
- **Tags** connect writes to reads: `placeOrder` invalidates `Cart` and `Orders`, so after checkout the cart empties and order history refreshes automatically.

### 2. Optimistic cart updates (`features/cart/cartApi.ts`)

When you tap **+** the UI should not wait for the network:

1. `onQueryStarted` runs as the request starts and uses `updateQueryData` to change the cached cart immediately (badge and totals update at once).
2. When the server answers, the cache is replaced with the server's version (the source of truth, e.g. if stock changed).
3. If the request fails, `patch.undo()` rolls the cache back.

The wishlist heart uses the same pattern.

### 3. Offline cart (`features/cart/cartPersistence.ts`)

- A store subscriber saves the cached cart to **AsyncStorage** whenever it changes.
- On launch, `upsertQueryData` puts that copy back into the cache before any network call, so the cart appears instantly, even offline.
- `CartScreen` then refetches; if the network is down, it keeps the saved copy and shows an "Offline" banner, and checkout is disabled until it can reach the server.

### 4. Fast product lists (`features/products`)

- **Infinite query**: `build.infiniteQuery` keeps every loaded page in `data.pages`; `onEndReached` calls `fetchNextPage()`. Each search/filter combination has its own cache entry, so going back to a previous filter is instant.
- **Debounced search** (300 ms) avoids a request on every keystroke.
- **FlatList tuning**: fixed-height cards with `getItemLayout` (no measuring while scrolling), `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`, `removeClippedSubviews`.
- **Memoised items**: `ProductCard` is wrapped in `React.memo`, and the screen passes `useCallback` handlers, so toggling one heart re-renders one card, not the list.
- **Image caching**: `expo-image` with `cachePolicy="memory-disk"` and `recyclingKey`.

### 5. Auth with JWT

- `POST /auth/login` returns a signed JWT (7-day expiry) and the user. Passwords are hashed with bcrypt.
- `fetchBaseQuery.prepareHeaders` adds `Authorization: Bearer <token>` to every request.
- A wrapper around the base query signs the user out when any request returns **401**.
- The session is saved in AsyncStorage and restored on launch. The navigator shows auth screens or the app depending on whether a token exists (React Navigation's recommended auth flow).

### 6. Checkout with Stripe (`CheckoutScreen.tsx`, `server/src/routes/orders.ts`)

1. App asks the server for a **PaymentIntent**. The **server prices the cart** from its own product data; the app never sends prices.
2. App shows Stripe's **PaymentSheet** (card details go straight to Stripe, never through our server).
3. App calls `POST /orders`. The server checks with Stripe that the intent **succeeded for the right amount**, then creates the order and clears the cart.

### 7. Push notifications for order status

- After sign-in the app asks for permission, gets an **Expo push token** and sends it to the API.
- When an order changes status, the server sends a push via Expo's push service, which delivers through **FCM** on Android and APNs on iOS.
- The **Simulate next status** button on the order screen plays the warehouse role so you can demo this.

### 8. Server design

- `createApp(store, payments)` takes its dependencies as arguments. Tests pass an in-memory store; production passes MongoDB. This is simple dependency injection.
- Input is validated with **zod**; money is stored as integer paise to avoid floating-point errors.
- Express 5 forwards async errors to one error handler, so routes stay free of try/catch.

---

## Interview cheat sheet

**Why RTK Query instead of fetching in `useEffect`?** Caching, request de-duplication, loading/error state, refetch on focus/reconnect and cache invalidation come built in. Less code and fewer bugs (race conditions, stale data).

**How do optimistic updates work and what if the request fails?** Patch the cache in `onQueryStarted`, await `queryFulfilled`, and call `patch.undo()` on failure. Then reconcile with the server's response.

**How did you keep the list smooth on mid-range Android?** Fixed item height + `getItemLayout`, memoised cards with stable callbacks, smaller render windows, `removeClippedSubviews`, cached images with `expo-image`, debounced search and paginated loading.

**How do you secure payments?** The server calculates the amount, card data only touches Stripe, and the server verifies the PaymentIntent before creating the order. Secret keys live only on the server.

**How does auth persist and expire?** JWT in AsyncStorage, restored on launch; any 401 triggers sign-out. For production I'd move the token to `expo-secure-store` and add refresh tokens.

**What would you improve next?** Secure storage for the token, refresh tokens, a product catalog stored in MongoDB with an admin panel, Stripe webhooks instead of polling the intent, server-side search indexes, and E2E tests with Maestro or Detox.
