# Photoshop AI Studio — Backend Walkthrough & E2E Testing Guide

This document covers how to configure the environment, run the database services, seed the default data, and test the backend SaaS flow end-to-end.

---

## ⚙️ Environment Setup

Create a `.env` file in the root of the workspace (`d:\Panel\.env`):

```env
NODE_ENV=development
PORT=3001

# MongoDB
MONGODB_URI=mongodb://admin:admin@localhost:27017/ai_studio?authSource=admin

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT secret keys
JWT_SECRET=your-jwt-secret-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-change-in-production

# AI mock key configs (API keys are protected on the backend)
OPENAI_API_KEY=mock-key
GEMINI_API_KEY=mock-key

# Client Configs
VITE_API_URL=http://localhost:3001/api/v1
```

---

## 🚀 Running Infrastructure & Applications

### 1. Spin up Databases

Ensure **Docker Desktop** is running, then start MongoDB and Redis under-the-hood:

```bash
cd docker
docker compose up -d mongodb redis
```

This starts:
- **MongoDB** on port `27017`
- **Redis** on port `6379`

### 2. Seed Default Plans & Presets

Populate the database collections with SaaS tiers (`Free`, `Pro`, `Studio`) and prompt templates (`Studio light`, `Sunset background`, etc.):

```bash
pnpm --filter api run db:seed
```

### 3. Start NestJS Backend API

Run the API gateway on port `3001`:

```bash
pnpm dev:api
```

### 4. Run Plugin & Admin (Optional)

```bash
# Start Vite plugin server (port 3000)
pnpm dev:plugin

# Start Next.js admin dashboard (port 3002)
pnpm dev:admin
```

---

## 🧪 E2E API Verification Scenarios (using curl)

Verify the foundation is functional using these scenarios:

### 🏥 Health check
Confirm NestJS, MongoDB, and Redis are connected.

```bash
curl -i -X GET http://localhost:3001/health
```
**Expected Output (`200 OK`):**
```json
{
  "status": "ok",
  "timestamp": "2026-07-06T09:30:00.000Z",
  "services": {
    "api": "up",
    "mongodb": "connected",
    "redis": "connected"
  }
}
```

```
**Note on Redis Dependency:**
If Redis is not running (e.g. Docker Desktop is offline), the health check will return status `"error"` with `503 Service Unavailable` because Redis is disconnected. However, **the NestJS API remains fully operational** for all core flows (Auth, Credits, Jobs) since they fall back gracefully when Redis is offline.

---

### 🔐 Scenario A: Register & Login Flow

#### 1. Register a new user (with 10 free credits by default)
```bash
curl -i -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "designer@studio.com",
    "password": "securepassword",
    "name": "Alex"
  }'
```
*Expected Output (`210 Created`): returns `user` record with `creditBalance: 10`, `accessToken`, and `refreshToken`.*

#### 2. Log in
```bash
curl -i -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "designer@studio.com",
    "password": "securepassword"
  }'
```
*Expected Output (`200 OK`): returns access and refresh tokens.*

#### 3. Access current profile
```bash
curl -i -X GET http://localhost:3001/api/v1/auth/me \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"
```

#### 4. Refresh token
```bash
curl -i -X POST http://localhost:3001/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<YOUR_REFRESH_TOKEN>"
  }'
```
*Expected Output: returns a new pair of tokens.*

---

### 💳 Scenario B: Credit Balance & Ledger Auditing

#### 1. Verify credit balance
```bash
curl -i -X GET http://localhost:3001/api/v1/credits/balance \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"
```
*Expected Output: `{"balance": 10}`.*

#### 2. Verify ledger history is currently empty
```bash
curl -i -X GET http://localhost:3001/api/v1/credits/transactions \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"
```
*Expected Output: `{"transactions": []}`.*

---

### 🛠️ Scenario C: Image Editing Job & Automatic Deduction

#### 1. Create a job (costs 2 credits)
```bash
curl -i -X POST http://localhost:3001/api/v1/jobs/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>" \
  -d '{
    "type": "edit-image",
    "model": "flux",
    "prompt": "change sky to sunset concept"
  }'
```
*Expected Output: `{"message": "Đang xếp hàng tác vụ xử lý ảnh", "jobId": "...", "status": "pending", "cost": 2}`.*

#### 2. Check balance immediately (deducted by 2 credits)
```bash
curl -X GET http://localhost:3001/api/v1/credits/balance \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"
```
*Expected Output: `{"balance": 8}`.*

#### 3. View ledger audit log
```bash
curl -X GET http://localhost:3001/api/v1/credits/transactions \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"
```
*Expected Output: returns the transaction with `amount: -2`, type `usage`, and reason details.*

#### 4. Query job status transitions
Query the status right after creation (returns `pending` or `processing`):
```bash
curl -X GET http://localhost:3001/api/v1/jobs/<JOB_ID> \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"
```

Wait 5 seconds and query again:
```bash
curl -X GET http://localhost:3001/api/v1/jobs/<JOB_ID> \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>"
```
*Expected Output: status updates to `completed` and returns a mock `outputImageUrl`.*

---

### ⚠️ Scenario D: Insufficient Balance Check

Since a new user has 10 credits:
1. Run 5 consecutive jobs (cost: 5 * 2 = 10 credits).
2. Balance drops to 0.
3. Attempt to run a 6th job:
```bash
curl -i -X POST http://localhost:3001/api/v1/jobs/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>" \
  -d '{
    "type": "edit-image",
    "model": "flux",
    "prompt": "change outfit to studio outfit"
  }'
```
**Expected Output (`400 Bad Request`):**
```json
{
  "message": "Không đủ credit để thực hiện tác vụ này",
  "error": "Bad Request",
  "statusCode": 400
}
```
*Credit system prevents operations when balance is insufficient, guarding API resource usage.*
