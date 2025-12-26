# 🔄 Workflow Automator

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.7-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![React Flow](https://img.shields.io/badge/React_Flow-11-FF0072?style=for-the-badge&logo=react&logoColor=white)

**نظام أتمتة سير العمل للمؤسسات والجامعات**

[English](#english) | [العربية](#العربية)

</div>

---

## العربية

### 📋 نظرة عامة

نظام متكامل لإنشاء وإدارة وتنفيذ سير العمل (Workflows) بشكل مرئي. يوفر محرر بصري متقدم لتصميم حالات سير العمل والانتقالات بينها.

### ✨ الميزات الرئيسية

- 🎨 **محرر مرئي متقدم** - تصميم سير العمل بالسحب والإفلات
- ✅ **12 قاعدة تحقق آلي** - التحقق من صحة سير العمل تلقائياً
- ▶️ **محاكاة تفاعلية** - اختبار سير العمل قبل النشر
- 📊 **لوحة تحكم شاملة** - إحصائيات ومتابعة في الوقت الفعلي
- 📤 **تصدير متعدد** - PDF, JSON, CSV, PNG
- 🔐 **مصادقة آمنة** - JWT مع تشفير bcrypt
- 📱 **تصميم متجاوب** - يعمل على جميع الأجهزة

### 🛠️ التقنيات المستخدمة

| Backend | Frontend |
|---------|----------|
| Node.js + Express | Next.js 16 |
| TypeScript | React 19 |
| Prisma ORM | React Flow |
| PostgreSQL | Tailwind CSS |
| JWT Auth | Framer Motion |

### 🚀 البدء السريع

#### المتطلبات
- Node.js 18+
- PostgreSQL 15+
- npm أو yarn

#### التثبيت

```bash
# استنساخ المستودع
git clone https://github.com/YOUR_USERNAME/workflow-automator.git
cd workflow-automator

# تثبيت تبعيات الباك إند
cd backend
npm install
cp .env.example .env
# قم بتعديل ملف .env بإعدادات قاعدة البيانات

# إعداد قاعدة البيانات
npx prisma migrate dev

# تشغيل الباك إند
npm run dev

# في نافذة أخرى - تثبيت وتشغيل الفرونت إند
cd ../frontend
npm install
npm run dev
```

#### الوصول
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

---

## English

### 📋 Overview

A comprehensive system for creating, managing, and executing workflows visually. Provides an advanced visual editor for designing workflow states and transitions.

### ✨ Key Features

- 🎨 **Advanced Visual Editor** - Drag-and-drop workflow design
- ✅ **12 Auto-Validation Rules** - Automatic workflow validation
- ▶️ **Interactive Simulation** - Test workflows before deployment
- 📊 **Comprehensive Dashboard** - Real-time statistics and monitoring
- 📤 **Multi-format Export** - PDF, JSON, CSV, PNG
- 🔐 **Secure Authentication** - JWT with bcrypt encryption
- 📱 **Responsive Design** - Works on all devices

### 🗂️ Project Structure

```
workflow-automator/
├── backend/                 # Express + TypeScript API
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── services/        # Business logic
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth & validation
│   │   ├── validators/      # Input validation (Zod)
│   │   └── utils/           # Helpers & utilities
│   ├── prisma/              # Database schema & migrations
│   └── tests/               # Unit & integration tests
│
├── frontend/                # Next.js 16 Application
│   └── src/
│       ├── app/             # App Router pages
│       ├── components/      # React components
│       ├── context/         # React Context (Auth)
│       ├── lib/             # API client & utilities
│       └── types/           # TypeScript definitions
│
└── README.md
```

### 📊 Database Models

| Model | Description |
|-------|-------------|
| `Kullanici` | Users |
| `IsAkisi` | Workflows |
| `Durum` | States (Nodes) |
| `Gecis` | Transitions (Edges) |
| `SimulasyonLog` | Simulation history |
| `DogrulamaSonucu` | Validation results |
| `IsAkisiVersiyon` | Workflow versions |

### 🧪 Testing

```bash
cd backend
npm test
```

### 📄 API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /api/kimlik-dogrulama/kayit` | User registration |
| `POST /api/kimlik-dogrulama/giris` | User login |
| `GET /api/is-akislari` | List workflows |
| `POST /api/is-akislari` | Create workflow |
| `GET /api/is-akislari/:id` | Get workflow details |
| `POST /api/is-akislari/:id/dogrula` | Validate workflow |
| `POST /api/is-akislari/:id/simule-et` | Simulate workflow |
| `GET /api/dashboard/stats` | Dashboard statistics |

---

## 📜 License

Copyright © 2025 **Hamed Mohamed**. All rights reserved.

---

<div align="center">

Made with ❤️ by **Hamed Mohamed**

</div>
