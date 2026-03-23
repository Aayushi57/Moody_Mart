# Moody Mart Website Backend Analysis and Integration Plan

## 1. Purpose

This document explains:

- how the current frontend website works
- which parts are real UI only and which parts are still mocked
- what database tables should be added
- what backend APIs are needed
- how to connect the frontend to the backend step by step

The current project is a frontend-only React + Vite ecommerce app with an admin dashboard. There is no real backend yet, so most business data is hardcoded or simulated in local state.

## 2. Current Frontend Architecture

### Tech stack

- Frontend: React 18 + Vite
- Routing: `react-router-dom`
- UI/animation: Tailwind CSS + Framer Motion
- Charts: Recharts
- HTTP library installed: Axios
- Current persistence:
  - product data: hardcoded JS file
  - admin data: hardcoded context state
  - cart/wishlist/theme: browser `localStorage`

### Main user routes

- `/` - Home page
- `/products` - Product listing with search, category filter, price filter, sorting
- `/product/:id` - Product detail page
- `/cart` - Shopping cart
- `/checkout` - Multi-step checkout
- `/order-success` - Success/confirmation page
- `/mood-ai` - Mood-based recommendation page
- `/login` - Customer login UI
- `/signup` - Customer signup UI
- `/profile` - Customer profile/orders/wishlist/settings UI

### Admin routes

- `/admin/login` - Admin login UI
- `/admin/dashboard` - Dashboard stats/charts
- `/admin/products` - Product management
- `/admin/orders` - Order list
- `/admin/users` - User list
- `/admin/settings` - Store settings

## 3. How the Website Currently Works

### 3.1 Product catalog

All main catalog content comes from `src/data/products.js`.

Current data includes:

- categories
- mood-to-category mapping
- products
- testimonials
- a few extra products

Each product currently has fields like:

- `id`
- `title`
- `price`
- `originalPrice`
- `category`
- `rating`
- `reviews`
- `image`
- `description`
- `tags`
- `badge`
- `badgeColor`

### 3.2 Home page

The home page shows:

- hero section
- category cards
- featured products
- trending products
- testimonials
- mood-based product preview

All of this is read from hardcoded arrays. Nothing is loaded from an API.

### 3.3 Product listing

The products page currently does all filtering in the browser:

- search by product title/category
- category filter
- max price filter
- sort by price/rating

This works only because all products are already present in frontend memory.

### 3.4 Product detail

The product detail page:

- finds the product from the local products array
- shows related products from same category
- shows dummy reviews
- allows add to cart
- allows add/remove wishlist

There is no backend call for:

- product details
- stock validation
- reviews
- related products
- wishlist sync

### 3.5 Cart

Cart data is stored in browser `localStorage`.

Current cart behavior:

- add/remove/update quantity
- calculate subtotal and total
- apply only one hardcoded coupon: `MOODY10`
- suggest products from local array

This means:

- cart is not shared across devices
- cart is lost if local storage is cleared
- coupon validation is fake
- there is no stock check

### 3.6 Checkout

Checkout is a frontend-only flow with 3 steps:

- Delivery
- Payment
- Review

Current behavior:

- validates fields only in frontend
- supports Card, UPI, COD UI
- generates a random order id
- clears the local cart
- redirects to success page

There is no real:

- order creation
- payment processing
- address save
- order item persistence
- coupon validation on server
- order status tracking

### 3.7 Order success page

The order success page reads data from route navigation state. If opened directly, it falls back to fake default values.

So right now:

- order confirmation is not tied to a saved database record
- invoice download is fake
- share works only as clipboard copy
- tracking timeline is static

### 3.8 Login and signup

Customer login and signup pages are only UI forms right now.

Current behavior:

- waits with `setTimeout`
- then redirects
- no real user creation
- no real login
- no token/session
- no password hashing
- no forgot-password flow
- no Google auth integration

### 3.9 Profile page

The profile page mixes fake and local data:

- profile info is hardcoded
- orders are dummy data
- wishlist comes from `localStorage`
- settings are only UI fields

So this page needs backend support for:

- real customer profile
- real order history
- address management
- preferences
- wishlist persistence

### 3.10 Mood AI page

The Mood AI page is not using AI yet. It currently:

- lets user choose a mood
- uses a fixed `moodMap`
- returns products from matching categories

This is a rule-based recommendation UI, not a backend AI system.

### 3.11 Chatbot

The chatbot is also mock behavior:

- user messages are added to local component state
- bot replies are randomly selected from a predefined array

There is no AI service, conversation storage, or product-aware backend logic.

### 3.12 Search

Navbar search and search modal both do client-side search against the local product array.

There is no:

- global backend search
- search analytics
- typo handling
- indexed product lookup

### 3.13 Admin panel

The admin panel is fully UI/demo right now.

Current behavior:

- admin login checks fixed credentials in frontend
- dashboard uses dummy orders/users/revenue/category data
- product CRUD updates React state only
- orders page uses dummy orders
- users page uses dummy users
- settings page only shows toast messages

Important note:

- admin routes are not truly protected by backend auth
- there is no role-based authorization
- admin logout is only navigation

## 4. What Is Real vs What Is Mocked

### Real right now

- page routing
- UI interactions
- animations
- cart and wishlist persistence in local storage
- theme persistence in local storage
- admin product add/edit/delete in temporary React state

### Mocked or missing backend

- customer auth
- admin auth
- product database
- product search API
- order creation
- order history
- payment flow
- coupon engine
- user profile management
- review system
- dashboard analytics
- chatbot/AI backend
- notifications
- image upload/storage

## 5. Recommended Backend Stack

For this project, the cleanest stack is:

- Backend framework: Node.js + Express or NestJS
- Database: PostgreSQL
- ORM: Prisma
- Auth: JWT with refresh token or secure session cookies
- File storage: Cloudinary or AWS S3
- Payments:
  - India-focused: Razorpay
  - Global option: Stripe

Why PostgreSQL is a strong fit:

- ecommerce data is relational
- orders and order items are structured
- filtering/searching products is easier
- admin reports are easier to query

## 6. Database Design

Below is the recommended database design. Some tables are required for MVP, some are phase 2.

### 6.1 Core tables for MVP

#### `users`

Purpose: customer and admin accounts

Suggested fields:

- `id`
- `name`
- `email` (unique)
- `phone`
- `password_hash`
- `role` (`customer`, `admin`)
- `status` (`active`, `blocked`, `inactive`)
- `avatar_url`
- `email_verified_at`
- `last_login_at`
- `created_at`
- `updated_at`

#### `addresses`

Purpose: customer delivery addresses

Suggested fields:

- `id`
- `user_id`
- `full_name`
- `phone`
- `line1`
- `line2`
- `landmark`
- `city`
- `state`
- `pincode`
- `country`
- `is_default`
- `created_at`
- `updated_at`

#### `categories`

Purpose: product grouping

Suggested fields:

- `id`
- `name`
- `slug`
- `icon`
- `color`
- `sort_order`
- `is_active`
- `created_at`
- `updated_at`

#### `moods`

Purpose: moods shown in AI/Mood Shop

Suggested fields:

- `id`
- `name`
- `slug`
- `label`
- `description`
- `icon`
- `color`
- `is_active`

#### `mood_category_map`

Purpose: connects moods to recommended categories

Suggested fields:

- `id`
- `mood_id`
- `category_id`
- `priority`

This matches the current frontend logic and is a good simple first version before real AI.

#### `products`

Purpose: main catalog table

Suggested fields:

- `id`
- `title`
- `slug`
- `sku`
- `category_id`
- `price`
- `original_price`
- `description`
- `short_description`
- `image_url`
- `badge`
- `badge_color`
- `stock_quantity`
- `rating_avg`
- `reviews_count`
- `is_active`
- `is_featured`
- `is_trending`
- `created_at`
- `updated_at`

#### `product_tags`

Purpose: optional tags like `Happy`, `Study`, `Relax`

Suggested fields:

- `id`
- `product_id`
- `tag`

You can also normalize this further with separate `tags` table if needed later.

#### `wishlist_items`

Purpose: save customer favorites

Suggested fields:

- `id`
- `user_id`
- `product_id`
- `created_at`

#### `carts`

Purpose: active shopping cart per user or guest session

Suggested fields:

- `id`
- `user_id` (nullable for guest cart)
- `session_id` (nullable for logged-in cart)
- `status` (`active`, `converted`, `abandoned`)
- `coupon_id` (nullable)
- `created_at`
- `updated_at`

#### `cart_items`

Purpose: items inside cart

Suggested fields:

- `id`
- `cart_id`
- `product_id`
- `quantity`
- `unit_price`
- `created_at`
- `updated_at`

#### `coupons`

Purpose: discount codes

Suggested fields:

- `id`
- `code` (unique)
- `discount_type` (`percentage`, `fixed`)
- `discount_value`
- `min_order_amount`
- `max_discount_amount`
- `usage_limit`
- `used_count`
- `starts_at`
- `ends_at`
- `is_active`

#### `orders`

Purpose: main order record

Suggested fields:

- `id`
- `order_number`
- `user_id`
- `address_id` (nullable if storing address snapshot only)
- `coupon_id` (nullable)
- `status` (`pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`)
- `payment_status` (`pending`, `paid`, `failed`, `refunded`)
- `payment_method` (`card`, `upi`, `cod`)
- `subtotal`
- `discount_amount`
- `delivery_fee`
- `total_amount`
- `currency`
- `address_snapshot` (JSON, recommended)
- `placed_at`
- `created_at`
- `updated_at`

#### `order_items`

Purpose: product snapshot per order

Suggested fields:

- `id`
- `order_id`
- `product_id`
- `product_title`
- `product_image_url`
- `unit_price`
- `quantity`
- `line_total`

Do not depend only on current product table values because product details may change later.

#### `payments`

Purpose: payment transaction records

Suggested fields:

- `id`
- `order_id`
- `provider`
- `provider_payment_id`
- `provider_order_id`
- `amount`
- `status`
- `raw_response` (JSON)
- `created_at`
- `updated_at`

#### `order_status_history`

Purpose: track order timeline

Suggested fields:

- `id`
- `order_id`
- `status`
- `note`
- `changed_by_user_id` (nullable)
- `created_at`

### 6.2 Important phase 2 tables

#### `reviews`

Purpose: product reviews

Suggested fields:

- `id`
- `product_id`
- `user_id`
- `rating`
- `title`
- `comment`
- `status` (`pending`, `approved`, `rejected`)
- `created_at`

#### `store_settings`

Purpose: admin settings from settings page

Suggested fields:

- `id`
- `store_name`
- `tagline`
- `support_email`
- `support_phone`
- `currency`
- `language`
- `logo_url`
- `created_at`
- `updated_at`

You can also use a key-value table if preferred.

#### `notification_preferences`

Purpose: admin settings for alerts

Suggested fields:

- `id`
- `user_id`
- `new_orders`
- `order_shipped`
- `low_stock`
- `new_user`
- `newsletter`
- `weekly_report`
- `updated_at`

#### `admin_security_settings`

Purpose: admin security config

Suggested fields:

- `id`
- `two_factor_enabled`
- `login_alerts_enabled`
- `session_timeout_minutes`
- `updated_at`

#### `testimonials`

Purpose: editable marketing testimonials on home page

Suggested fields:

- `id`
- `name`
- `role`
- `avatar_url`
- `text`
- `rating`
- `is_active`
- `sort_order`

### 6.3 Optional phase 3 tables

#### `search_logs`

Purpose: track popular searches and search analytics

#### `chat_conversations`

Purpose: store chatbot sessions

#### `chat_messages`

Purpose: store user/bot messages

#### `recommendation_logs`

Purpose: store selected mood and recommended results for analytics

## 7. API Design

### 7.1 Auth APIs

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

### 7.2 Catalog APIs

- `GET /api/categories`
- `GET /api/moods`
- `GET /api/products`
- `GET /api/products/:id`
- `GET /api/products/:id/related`
- `GET /api/products/:id/reviews`
- `GET /api/search?q=...`

Recommended product list query params:

- `search`
- `category`
- `minPrice`
- `maxPrice`
- `sort`
- `page`
- `limit`
- `featured`
- `trending`

### 7.3 Wishlist APIs

- `GET /api/wishlist`
- `POST /api/wishlist/:productId`
- `DELETE /api/wishlist/:productId`

### 7.4 Cart APIs

- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:itemId`
- `DELETE /api/cart/items/:itemId`
- `POST /api/cart/apply-coupon`
- `DELETE /api/cart/coupon`

### 7.5 Address APIs

- `GET /api/addresses`
- `POST /api/addresses`
- `PATCH /api/addresses/:id`
- `DELETE /api/addresses/:id`

### 7.6 Order and checkout APIs

- `POST /api/checkout/validate`
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/:id`
- `GET /api/orders/:id/tracking`
- `POST /api/orders/:id/cancel`

### 7.7 Payment APIs

- `POST /api/payments/create-order`
- `POST /api/payments/verify`
- `POST /api/payments/webhook`

### 7.8 Profile APIs

- `GET /api/profile`
- `PATCH /api/profile`
- `GET /api/profile/orders`
- `GET /api/profile/preferences`
- `PATCH /api/profile/preferences`

### 7.9 Mood recommendation APIs

Version 1 simple rule-based:

- `GET /api/recommendations/mood/:moodSlug`

Version 2 AI-powered:

- `POST /api/recommendations/mood`
  - input: mood, optional recent browsing/cart history
  - output: recommended products and reason

### 7.10 Admin APIs

- `POST /api/admin/auth/login`
- `GET /api/admin/dashboard/stats`
- `GET /api/admin/dashboard/revenue`
- `GET /api/admin/dashboard/categories`
- `GET /api/admin/products`
- `POST /api/admin/products`
- `PATCH /api/admin/products/:id`
- `DELETE /api/admin/products/:id`
- `GET /api/admin/orders`
- `PATCH /api/admin/orders/:id/status`
- `GET /api/admin/users`
- `PATCH /api/admin/users/:id/status`
- `GET /api/admin/settings`
- `PUT /api/admin/settings`

## 8. Frontend to Backend Connection Plan

### Step 1: Create a shared API layer

Add a structure like:

- `src/lib/apiClient.js`
- `src/services/authApi.js`
- `src/services/productsApi.js`
- `src/services/cartApi.js`
- `src/services/orderApi.js`
- `src/services/profileApi.js`
- `src/services/adminApi.js`

Use Axios with:

- `baseURL: import.meta.env.VITE_API_BASE_URL`
- auth headers or cookie support
- response error handling

### Step 2: Add environment variables

Add frontend env:

- `VITE_API_BASE_URL=http://localhost:5000/api`

### Step 3: Replace hardcoded data screen by screen

#### Home page

Replace local imports with:

- `GET /categories`
- `GET /products?featured=true`
- `GET /products?trending=true`
- `GET /testimonials`

#### Products page

Replace browser filtering with server request:

- `GET /products?search=&category=&minPrice=&maxPrice=&sort=&page=`

#### Product detail page

Replace local lookup with:

- `GET /products/:id`
- `GET /products/:id/related`
- `GET /products/:id/reviews`

#### Login/signup

Connect forms to:

- `POST /auth/login`
- `POST /auth/signup`

After login:

- store token or rely on secure cookie
- fetch `/auth/me`
- update global auth state

#### Cart

Replace local cart logic with:

- `GET /cart`
- `POST /cart/items`
- `PATCH /cart/items/:id`
- `DELETE /cart/items/:id`

For guest users, either:

- keep temporary local cart until login, or
- create guest cart with `session_id`

Best approach:

- support guest cart
- merge guest cart into account cart after login

#### Wishlist

Replace local storage wishlist with backend wishlist for logged-in users.

Possible approach:

- guest mode: local storage
- logged-in mode: backend sync

#### Checkout

Change the current flow to:

1. validate cart from backend
2. validate coupon from backend
3. create payment order
4. verify payment or mark COD
5. create final order
6. clear cart in backend
7. open success page using real order id

#### Order success

Do not rely only on route state.

Use:

- `/order-success?orderId=...`
- then call `GET /orders/:id`

#### Profile

Replace hardcoded info with:

- `GET /profile`
- `GET /profile/orders`
- `GET /wishlist`
- `GET /addresses`
- `PATCH /profile`

#### Mood AI

For first backend version, call:

- `GET /recommendations/mood/:moodSlug`

Backend can still use `mood_category_map` internally and later be upgraded to real AI without changing the UI much.

#### Admin dashboard

Replace dummy stats with:

- `/admin/dashboard/stats`
- `/admin/dashboard/revenue`
- `/admin/dashboard/categories`

#### Admin products

Replace context-only state with real CRUD:

- `GET /admin/products`
- `POST /admin/products`
- `PATCH /admin/products/:id`
- `DELETE /admin/products/:id`

#### Admin orders

Replace dummy orders with:

- `GET /admin/orders`
- `PATCH /admin/orders/:id/status`

#### Admin users

Replace dummy users with:

- `GET /admin/users`
- `PATCH /admin/users/:id/status`

#### Admin settings

Replace toast-only save with:

- `GET /admin/settings`
- `PUT /admin/settings`

### Step 4: Add auth guards

Add route protection for:

- `/profile`
- `/checkout`
- `/admin/*`

Rules:

- normal customer cannot open admin pages
- unauthenticated user cannot access profile/order pages
- admin auth should be separate from customer auth or at least role-based

### Step 5: Add backend validation

Do not trust frontend values for:

- price
- coupon discount
- stock quantity
- total amount
- order id
- payment status

The backend must calculate final totals itself.

## 9. Recommended MVP Backend Scope

If the goal is to launch quickly, build backend in this order:

### Phase 1

- users
- auth
- categories
- products
- product listing/detail API

### Phase 2

- wishlist
- cart
- addresses

### Phase 3

- coupons
- orders
- order items
- order tracking
- payment integration

### Phase 4

- admin dashboard
- admin product CRUD
- admin order management
- admin user management
- admin settings

### Phase 5

- reviews
- chatbot backend
- advanced AI recommendations
- analytics/search logs

## 10. Important Business Rules to Add in Backend

- product stock cannot go below zero
- cancelled orders should not count as revenue
- product price used in order must be stored as snapshot
- only logged-in users can save wishlist permanently
- only verified successful payments should mark order as paid
- only admin users can access admin APIs
- only customers who purchased a product should be allowed to review it
- coupon rules must be checked on server
- order status changes should be logged in `order_status_history`

## 11. Current Frontend File Mapping to Backend Work

### Customer-facing files

- `src/data/products.js`
  - replace hardcoded catalog/testimonials/mood data with API-fed data
- `src/context/CartContext.jsx`
  - connect cart and wishlist to backend
- `src/pages/Login.jsx`
  - connect login API
- `src/pages/Signup.jsx`
  - connect signup API
- `src/pages/Products.jsx`
  - connect product listing API
- `src/pages/ProductDetail.jsx`
  - connect product detail/reviews/related APIs
- `src/pages/Cart.jsx`
  - connect cart and coupon validation APIs
- `src/pages/Checkout.jsx`
  - connect address/cart/payment/order APIs
- `src/pages/OrderSuccess.jsx`
  - fetch order by real order id
- `src/pages/Profile.jsx`
  - connect profile, orders, wishlist, addresses, preferences
- `src/pages/MoodAI.jsx`
  - connect recommendation API
- `src/components/Navbar.jsx`
  - connect search API and auth-aware UI
- `src/components/ChatBot.jsx`
  - later connect AI/chat backend

### Admin files

- `src/context/AdminContext.jsx`
  - should be replaced by real admin API calls
- `src/admin/pages/AdminLogin.jsx`
  - connect admin auth
- `src/admin/pages/AdminDashboard.jsx`
  - connect stats/report APIs
- `src/admin/pages/AdminProducts.jsx`
  - connect product CRUD
- `src/admin/pages/AdminOrders.jsx`
  - connect orders API
- `src/admin/pages/AdminUsers.jsx`
  - connect users API
- `src/admin/pages/AdminSettings.jsx`
  - connect settings API

## 12. Risks in the Current Frontend That Backend Must Fix

- anyone can currently reach admin routes if they know the URL
- login/signup do not create real sessions
- order confirmation can be opened with fake fallback data
- cart totals are fully client-side and can be manipulated
- product stock is not enforced
- reviews are not real
- coupons are hardcoded
- profile data is not user-specific

## 13. Final Recommendation

The best first backend version for Moody Mart is:

- PostgreSQL database
- Node.js backend
- JWT/cookie auth
- product/category/order/cart/user modules
- admin role system
- simple rule-based mood recommendation endpoint

That will let you convert this frontend from a demo ecommerce UI into a working full-stack application without changing the design too much.

## 14. Best Next Step

After this document, the next best implementation step is:

1. design the PostgreSQL schema
2. build auth + product APIs
3. connect product list/detail pages
4. then move to cart, checkout, and orders

If needed, this can be followed by:

- a full SQL schema
- Prisma models
- Express/NestJS backend folder structure
- exact frontend API integration changes file by file
