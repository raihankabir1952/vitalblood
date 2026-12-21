# 🩸 VitalBlood

### Every Drop Counts. Every Life Matters.

**VitalBlood** is a blood donation management platform that connects blood donors with people in need. It simplifies donor discovery, donation request management, and funding contributions through a centralized platform.

The platform provides dedicated dashboards for Admins, Volunteers, and Donors, making blood donation activities easier to manage and coordinate.

<p align="center">
  <a href="https://vitalblood-8ojh.vercel.app/">
    <img src="https://img.shields.io/badge/🌐_Live_Website-VitalBlood-7F1D1D?style=for-the-badge" alt="Live Website"/>
  </a>
  <a href="https://github.com/raihankabir1952/vitalblood">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub Repository"/>
  </a>
</p>

---

## 🌐 Project Links

| Resource | Link |
|---|---|
| 🌍 Live Website | [VitalBlood](https://vitalblood-8ojh.vercel.app/) |
| ⚙️ Backend API | [API Server](https://vitalblood.vercel.app/) |
| 💻 Frontend Source Code | [View Frontend](https://github.com/raihankabir1952/vitalblood/tree/master/web) |
| 🖥️ Backend Source Code | [View Backend](https://github.com/raihankabir1952/vitalblood/tree/master/api) |
| 📦 GitHub Repository | [VitalBlood Repository](https://github.com/raihankabir1952/vitalblood) |

---

## 📸 Application Screenshots

### 🏠 Home Page

![VitalBlood Home Page](./web/screenshots/home.png)

### 🩸 Blood Donor Search

![Blood Donor Search](./web/screenshots/donor-search.png)

### 👑 Admin Dashboard

![Admin Dashboard](./web/screenshots/admin-dashboard.png)

### 🤝 Volunteer Dashboard

![Volunteer Dashboard](./web/screenshots/volunteer-dashboard.png)

### ❤️ Donor Dashboard

![Donor Dashboard](./web/screenshots/donor-dashboard.png)

### 💳 Funding

![Funding Page](./web/screenshots/funding.png)

---

## ✨ Key Features

### 🔐 Authentication & User Management

- Secure user registration and login using Better Auth.
- JWT-based API authentication and authorization.
- Role-based access control.
- User profile management.
- Admin can manage users and block or unblock accounts.
- New users are assigned the default DONOR role.

### 🩸 Blood Donor Search

- Search donors by blood group.
- Filter donors by district and upazila.
- View available donor information.
- Download search results as PDF.
- Responsive donor search interface.

### 📝 Blood Donation Management

- Create and manage blood donation requests.
- View public donation requests.
- Manage personal donation requests.
- Eligible donors can accept available requests.
- Admins and Volunteers can manage request statuses.
- Track requests through PENDING, INPROGRESS, DONE, and CANCELED statuses.

### 👥 Role-Based Dashboard

**👑 Admin Dashboard**

- Manage all registered users.
- Manage blood donation requests.
- Monitor donation statistics.
- View funding statistics.
- Monitor platform activities.

**🤝 Volunteer Dashboard**

- View and manage donation requests.
- Update donation request statuses.
- Monitor donation activities.

**❤️ Donor Dashboard**

- View personal donation requests.
- Create new donation requests.
- Accept available donation requests.
- Manage personal profile.

### 💳 Funding & Payment

- Stripe payment integration.
- Funding support from all three user roles.
- Secure Stripe Checkout.
- Payment verification through Stripe Webhooks.
- Funding history and transaction records.
- Funding statistics.

### 🤖 AI Chatbot

- Integrated Google Gemini AI.
- AI-powered user assistance.
- Interactive chatbot experience.

### 📊 Dashboard Analytics

- Monthly donation statistics.
- Monthly funding statistics.
- Donation status overview.
- User role distribution.
- Visual charts and reports.

### 👤 Profile Management

- View and update personal information.
- Upload profile images.
- Manage blood group and location information.

### 📄 PDF Export

- Export donor search results as PDF.
- Organized donor information in a structured table.
- Includes generation date, result count, and page information.

---

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| 👑 **ADMIN** | Full platform management, user management, donation requests, and funding statistics. |
| 🤝 **VOLUNTEER** | Monitor and manage blood donation requests. |
| ❤️ **DONOR** | Search donors, create donation requests, and accept available requests. |

---

## 🛠️ Technology Stack

### 🎨 Frontend

| Technology | Purpose |
|---|---|
| ⚛️ React.js | UI development |
| ▲ Next.js | Frontend framework |
| 🎨 Tailwind CSS | Styling |
| 🧩 shadcn/ui | UI components |
| ✨ Framer Motion | Animations |
| 🔔 Sonner | Notifications |
| 📄 jsPDF | PDF generation |
| 📋 jsPDF-AutoTable | PDF table generation |

### ⚙️ Backend

| Technology | Purpose |
|---|---|
| 🟢 Node.js | JavaScript runtime |
| 🚂 Express.js | Backend framework |
| 🍃 MongoDB | Database |
| 🔑 Better Auth | Authentication |
| 🎫 JWT | API authorization |

### 🔌 Third-Party Services

| Service | Purpose |
|---|---|
| 💳 Stripe | Payment processing |
| 🖼️ ImgBB | Image hosting |
| 🤖 Google Gemini AI | AI chatbot |

### 🚀 Deployment

- ▲ Vercel (Frontend)
- ▲ Vercel (Backend)

---

## 🧠 Technical Challenges & Solutions

During development, several technical challenges were encountered and resolved.

### 1. Authentication & JWT Management

**Challenge:** Maintaining authenticated API access and handling user sessions correctly across different accounts.

**Solution:** Implemented Better Auth, JWT verification middleware, and role-based authorization to protect private API routes.

### 2. Production API Configuration

**Challenge:** Some frontend API requests were using localhost URLs, causing failures after deployment.

**Solution:** Replaced hardcoded API URLs with environment-based configuration to support both local development and production.

### 3. Donation Request Access & Status Management

**Challenge:** Managing request availability, donor acceptance, and status transitions while preventing unauthorized or invalid actions.

**Solution:** Implemented backend validation and role-based restrictions for donation request operations.

### 4. Stripe Payment Integration

**Challenge:** Handling payment completion and ensuring successful transactions were recorded correctly.

**Solution:** Integrated Stripe Checkout and Webhooks to verify payments and store successful funding records in MongoDB.

### 5. Consistent User Information

**Challenge:** User name changes could cause inconsistent names in donation and funding history.

**Solution:** Improved data handling to retrieve current user information from the user collection when displaying related records.

### 6. Production & Responsive Testing

**Challenge:** API requests, authentication, and application behavior needed to work consistently across desktop and mobile devices.

**Solution:** Tested production functionality across different devices and improved API configuration and request handling.

---

## 🚀 Getting Started

### Prerequisites

- 📦 Node.js
- 📦 npm
- 🍃 MongoDB

### 1. Clone the Repository

```bash
git clone https://github.com/raihankabir1952/vitalblood.git
cd vitalblood
```

### 2. Backend Setup

```bash
cd api
npm install
```

Create a `.env` file inside the `api` directory:

```env
PORT=5000
MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
JWT_SECRET=
FRONTEND_URL=
IMGBB_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
GEMINI_API_KEY=
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd web
npm install
```

Create a `.env.local` file inside the `web` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Configure any additional environment variables required by your frontend setup.

Start the frontend:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔮 Future Work

- 🤝 **Become a Volunteer:** Allow registered donors to apply for the Volunteer role.
- ✅ **Admin Approval System:** Enable Admins to review, approve, or reject volunteer applications.
- 🔔 **Notification System:** Introduce notifications for donation requests and application updates.
- 📍 **Location-Based Improvements:** Improve donor discovery using location-based features.
- 📈 **Advanced Analytics:** Add more detailed platform reports and insights.

---

## ❤️ Our Mission

We believe every drop of blood can make a difference.

VitalBlood aims to make blood donation easier, faster, and more accessible by connecting donors with people who need help.

<h2 align="center">🩸 Every Drop Counts. Every Life Matters.</h2>

---

## 👨‍💻 About the Developer

<p align="center">
  <strong>Md Raihan Kabir</strong><br/>
  Full-Stack Web Developer
  <br/><br/>
  <a href="https://github.com/raihankabir1952">
    <img src="https://img.shields.io/badge/GitHub-raihankabir1952-181717?style=for-the-badge&logo=github" alt="GitHub Profile"/>
  </a>
  <a href="https://raihan-s-portfolio-seven.vercel.app/">
    <img src="https://img.shields.io/badge/Portfolio-Visit_My_Portfolio-7F1D1D?style=for-the-badge&logo=vercel" alt="Portfolio"/>
  </a>
</p>

<p align="center">
  Made with ❤️ by Md Raihan Kabir
</p>
