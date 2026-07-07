# 📋 Photoshop AI Studio Panel — Project Understanding

## Tổng quan sản phẩm

**Photoshop AI Studio** là một plugin thương mại dạng **SaaS** chạy bên trong Adobe Photoshop, cho phép người dùng chỉnh sửa và tạo ảnh bằng AI **ngay trong Photoshop** — chỉ cần nhập yêu cầu bằng **tiếng Việt** đơn giản.

> [!IMPORTANT]
> Plugin chỉ là **client**. Toàn bộ logic xử lý (auth, credit, AI, queue, storage) nằm ở **backend**. Không có API key AI nào nằm trong plugin.

---

## Kiến trúc hệ thống

```mermaid
graph LR
    subgraph Photoshop
        A["UXP Plugin<br/>React + TypeScript"]
    end

    subgraph Backend
        B["NestJS API Gateway"]
        C["Auth / Credit / Billing"]
        D["Job Module"]
        E["Queue<br/>Redis + BullMQ"]
        F["Worker"]
    end

    subgraph AI Providers
        G["OpenAI Image"]
        H["Gemini Image"]
        I["Flux / ComfyUI"]
        J["Upscale Model"]
        K["Remove BG Model"]
    end

    subgraph Storage
        L["Cloudflare R2 / S3"]
    end

    A -->|"Upload ảnh + prompt"| B
    B --> C
    B --> D
    D --> E
    E --> F
    F --> G & H & I & J & K
    F -->|"Save output"| L
    L -->|"Signed URL"| B
    B -->|"Trả kết quả"| A
    A -->|"Tạo layer mới"| Photoshop
```

---

## Tech Stack

| Layer | Công nghệ | Lý do chọn |
|-------|-----------|-------------|
| **Plugin** | UXP + React + TypeScript | Hướng chính thức của Adobe, DOM API + BatchPlay |
| **Backend** | NestJS + TypeScript | Modular, phù hợp SaaS, dễ chia module |
| **Database** | PostgreSQL | ACID, quan hệ rõ ràng cho user/credit/job |
| **Queue** | Redis + BullMQ | AI xử lý lâu → cần async job processing |
| **Storage** | Cloudflare R2 | S3-compatible, rẻ hơn AWS, egress free |
| **AI** | OpenAI + Gemini + Flux/ComfyUI | Đa provider, fallback khi lỗi |
| **Auth** | JWT + Refresh Token | Stateless, phù hợp plugin environment |
| **Deploy** | Docker + Nginx + VPS/Cloud | Kiểm soát chi phí, tự host được |
| **Payment** | Stripe (quốc tế), PayOS/VietQR/Momo (VN) | Stripe ưu tiên MVP, VN thêm sau |

---

## Data Flow chính

```mermaid
sequenceDiagram
    participant User as Người dùng
    participant PS as Photoshop
    participant Plugin as UXP Plugin
    participant API as NestJS Backend
    participant Queue as BullMQ
    participant Worker as Worker
    participant AI as AI Provider
    participant S3 as R2 Storage

    User->>PS: Mở ảnh
    User->>Plugin: Nhập prompt tiếng Việt
    User->>Plugin: Chọn options (model, preset, character lock...)
    Plugin->>Plugin: Lấy active document/layer
    Plugin->>API: Upload ảnh + prompt + options
    API->>API: Kiểm tra auth + credit
    API->>API: Trừ credit
    API->>Queue: Tạo job → đưa vào queue
    API-->>Plugin: Trả job_id + status: pending
    Queue->>Worker: Dequeue job
    Worker->>Worker: Enhance prompt (Vi → En + kỹ thuật)
    Worker->>AI: Gọi AI provider
    AI-->>Worker: Trả ảnh output
    Worker->>S3: Lưu output + thumbnail
    Worker->>API: Cập nhật job: completed
    Plugin->>API: Poll hoặc WebSocket nhận status
    API-->>Plugin: Trả signed URL ảnh output
    Plugin->>PS: Tạo layer mới từ ảnh output
```

---

## Module Breakdown

### 🔐 Plugin Modules (Frontend)

| Module | Chức năng |
|--------|-----------|
| **Login** | Email/password auth, lưu JWT tokens |
| **Dashboard** | Tên user, gói, credit, lịch sử |
| **AI Edit** | Core: upload ảnh, nhập prompt, chọn options, nhận kết quả |
| **Reference Image** | 1–4 ảnh tham chiếu (mặt, style, ánh sáng, pose, nền) |
| **Character Lock** | Toggle giữ nguyên nhân vật (mặt, tóc, dáng, pose, trang phục) |
| **Presets** | 15+ preset buttons (đổi nền, ánh sáng, studio, cưới, vintage...) |
| **Prompt Enhance** | Tối ưu prompt ngắn → prompt kỹ thuật đầy đủ |
| **History** | Lịch sử prompt + ảnh, chạy lại, xóa, bookmark |
| **Upscale** | 2x/4x/12MP/24MP/48MP |
| **Batch** | Nhiều ảnh + cùng prompt, queue riêng |
| **Output** | As Layer / New File / Export PSD/PNG/JPG |

### ⚙️ Backend Modules

| Module | Chức năng |
|--------|-----------|
| **Auth** | Register, login, refresh, logout, forgot password, verify email |
| **User** | Profile, plan, credit balance, usage history |
| **Billing** | Plans (Free/Pro/Studio/Enterprise), credit packages, Stripe |
| **Credit** | Trừ credit theo loại task, log transactions |
| **Job** | CRUD job, trạng thái (pending→processing→completed/failed) |
| **Queue** | Redis + BullMQ, worker processes |
| **AI Gateway** | Provider interface: `editImage`, `generateImage`, `upscale`, `removeBackground` |
| **Prompt** | Enhance, templates, library, Vi→En conversion, negative prompt |
| **Storage** | Upload/download, thumbnails, signed URLs, auto-cleanup |
| **Admin** | User management, credit adjustment, API cost tracking, preset management |

---

## Credit System

| Tác vụ | Credit |
|--------|--------|
| AI Edit | 2 |
| Upscale | 1 |
| Background Replace | 2 |
| Character Lock | 3 |
| Batch | Tính theo từng ảnh |

> [!IMPORTANT]
> Backend là nơi **duy nhất** trừ credit. Plugin không tự tính toán credit.

---

## Database Schema (7 tables)

```mermaid
erDiagram
    users ||--o{ credit_transactions : has
    users ||--o{ jobs : creates
    users ||--o{ prompt_history : has
    users }o--|| plans : subscribes
    jobs ||--o{ api_usage_logs : generates
    jobs ||--o| credit_transactions : triggers

    users {
        uuid id PK
        string email UK
        string password_hash
        string name
        string avatar
        uuid plan_id FK
        int credit_balance
        timestamp created_at
        timestamp updated_at
    }

    plans {
        uuid id PK
        string name
        int monthly_credit
        decimal price
        jsonb features
    }

    credit_transactions {
        uuid id PK
        uuid user_id FK
        int amount
        string type
        string reason
        uuid job_id FK
        timestamp created_at
    }

    jobs {
        uuid id PK
        uuid user_id FK
        string type
        string status
        string model
        text prompt
        text enhanced_prompt
        string input_image_url
        string output_image_url
        jsonb reference_image_urls
        int credit_cost
        text error_message
        timestamp created_at
        timestamp completed_at
    }

    prompt_history {
        uuid id PK
        uuid user_id FK
        text prompt
        text enhanced_prompt
        string preset_type
        timestamp created_at
    }

    presets {
        uuid id PK
        string name
        string category
        text prompt_template
        boolean is_active
    }

    api_usage_logs {
        uuid id PK
        string provider
        string model
        uuid job_id FK
        uuid user_id FK
        decimal estimated_cost
        string status
        timestamp created_at
    }
```

---

## AI Gateway Design

```typescript
// Provider Interface — mọi AI provider đều implement interface này
interface AIProvider {
  editImage(input: EditImageInput): Promise<AIResult>;
  generateImage(input: GenerateImageInput): Promise<AIResult>;
  upscale(input: UpscaleInput): Promise<AIResult>;
  removeBackground(input: RemoveBGInput): Promise<AIResult>;
}

// Các provider cụ thể
// OpenAIProvider   → gpt-image-1, dall-e-3
// GeminiProvider   → gemini-2.0-flash
// FluxProvider     → flux-pro, flux-dev
// ComfyUIProvider  → self-hosted workflows
// UpscaleProvider  → Real-ESRGAN, etc.
```

> [!TIP]
> Plugin **không cần biết** đang dùng AI nào. Backend tự quyết định provider dựa trên user selection hoặc fallback logic.

---

## API Endpoints tổng hợp

### Auth & User
```
POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /me
GET  /me/credits
GET  /me/plan
```

### Core Operations
```
POST /images/upload
POST /jobs/edit-image
POST /jobs/generate-image
POST /jobs/upscale
GET  /jobs/:id
GET  /jobs/:id/result
GET  /history
```

### Prompt & Presets
```
POST /prompt/enhance
GET  /presets
POST /presets/run
```

### Admin
```
GET  /admin/users
GET  /admin/jobs
GET  /admin/usage
POST /admin/users/:id/add-credit
POST /admin/presets
```

---

## MVP v1 Scope

### ✅ Làm trong MVP

| Feature | Chi tiết |
|---------|----------|
| Login | Email/password + JWT |
| Credit | Backend trừ credit |
| Upload ảnh | Lấy từ active document Photoshop |
| Prompt input | Nhập tiếng Việt |
| Prompt enhance | Vi → En + mở rộng kỹ thuật |
| AI provider | OpenAI Image (1 provider trước) |
| Output | Nhận ảnh → tạo layer mới |
| History | Lưu prompt + ảnh đã xử lý |
| Admin | Cộng/trừ credit thủ công |

### ❌ Chưa cần cho MVP

- Batch processing
- Nhiều AI model (chỉ cần 1 trước)
- Payment tự động (Stripe)
- Admin dashboard phức tạp
- Marketplace preset
- Team account

---

## Rủi ro kỹ thuật & Giải pháp

| # | Rủi ro | Mức độ | Giải pháp |
|---|--------|--------|-----------|
| 1 | **Giữ nhân vật ổn định** — tính năng khó nhất | 🔴 Cao | Character Lock prompt engineering + reference images + face embedding |
| 2 | **Chất lượng ảnh không ổn định** | 🔴 Cao | Multi-provider fallback, quality scoring, prompt tuning |
| 3 | **Chi phí API cao** | 🟡 Trung bình | Credit system giới hạn, cache kết quả tương tự, monitor cost/job |
| 4 | **Queue nghẽn** khi nhiều user | 🟡 Trung bình | BullMQ concurrency control, priority queue, rate limiting |
| 5 | **API key bị lộ** | 🔴 Cao | Key chỉ ở backend, plugin không chứa key |
| 6 | **Phụ thuộc 1 AI provider** | 🟡 Trung bình | AI Gateway pattern → dễ thêm/đổi provider |
| 7 | **Dữ liệu ảnh người dùng** | 🟡 Trung bình | Chính sách lưu/xóa rõ ràng, auto-cleanup |
| 8 | **Debug khó** khi lỗi ở AI | 🟡 Trung bình | `api_usage_logs` table, error tracking chi tiết |

---

## Giao diện & UX

| Yếu tố | Chi tiết |
|---------|----------|
| **Theme** | Dark theme giống Photoshop native |
| **Accent** | Tím/xanh (purple/blue gradient) |
| **Preview** | Before/After ảnh gốc vs kết quả |
| **History** | Cuộn ngang ở dưới cùng |
| **Status indicators** | Đang upload → Tối ưu prompt → Xử lý AI → Tải kết quả → Đã thêm vào PS |
| **Sidebar** | AI Edit, Tạo ảnh, Tham chiếu, Lịch sử, Preset, Công cụ, Upscale, Batch, Cài đặt |

---

## Điểm cần nhấn mạnh

> [!CAUTION]
> **Phần khó không nằm ở UI panel, mà nằm ở:**
> 1. **Giữ nhân vật không bị đổi mặt** — đây là tính năng make-or-break
> 2. **Ảnh ra ổn định** — không méo tay/mắt/miệng, ánh sáng tự nhiên, không giả
> 3. **Queue không nghẽn** — xử lý ảnh AI thường mất 10-60s/ảnh
> 4. **Kiểm soát chi phí API** — mỗi request có thể tốn $0.02-$0.10+

UI có thể làm đẹp; **chất lượng ảnh mới là phần quyết định sản phẩm có bán được hay không.**

---

## Kết luận

Tôi đã hiểu đầy đủ dự án **Photoshop AI Studio Panel** với các điểm chính:

- **Mô hình SaaS**: Plugin là client thuần, backend xử lý mọi thứ
- **Kiến trúc**: UXP Plugin → NestJS API → BullMQ Queue → AI Providers → R2 Storage → Back to Photoshop
- **MVP-first**: Bắt đầu với login, credit, 1 AI provider (OpenAI), prompt enhance, output as layer
- **Modular**: AI Gateway pattern cho phép thêm provider mà không sửa plugin
- **Thách thức chính**: Character consistency, image quality, cost control, queue management

Khi bạn sẵn sàng bắt đầu code, chỉ cần nói — tôi sẽ tạo implementation plan chi tiết theo từng phase.
