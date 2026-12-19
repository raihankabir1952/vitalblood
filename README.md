# 🩸 VitalBlood
### Connecting Blood Donors. Saving Lives.

VitalBlood is a blood donation platform designed to connect blood donors with people in need. It provides a simple and accessible way to create donation requests, find available donors, manage donation activities, and support the community.

Built with modern web technologies, VitalBlood aims to make blood donation more organized, accessible, and efficient.

---

## ✨ Key Features

- 🔐 **Authentication:** Secure user authentication and JWT-protected API access.
- 👥 **Role-Based Access:** Separate permissions for Admin, Volunteer, and Donor.
- 🩸 **Blood Donation Requests:** Create, browse, accept, and manage blood donation requests.
- 📊 **Dashboard:** Role-specific dashboards with donation statistics and activity summaries.
- 👤 **User Management:** Admin can manage users and block or unblock accounts.
- 💳 **Funding System:** Support the platform through secure Stripe payments.
- 🤖 **AI Blood Donation Assistant:** Gemini-powered chatbot for donor eligibility, preparation, donation procedures, and aftercare.
- 📍 **Location-Based Information:** District and Upazila selection for donation requests.
- 🖼️ **Image Upload:** Profile image upload using ImgBB.
- 📱 **Responsive Design:** User-friendly interface across different screen sizes.

---

## 🛠️ Tech Stack

<p align="center">
  <strong>Frontend</strong>
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=nextjs,react,js,tailwind" />
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=html,css" />
</p>

<p align="center">
  <strong>Backend & Database</strong>
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=nodejs,express,mongodb" />
</p>

<p align="center">
  <strong>Tools & Services</strong>
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=git,github,vscode" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Better%20Auth-Authentication-black?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white" />
  <img src="https://img.shields.io/badge/Google%20Gemini-AI-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white" />
  <img src="https://img.shields.io/badge/ImgBB-Image%20Hosting-1E90FF?style=for-the-badge" />
</p>

---

## 👥 User Roles

| Role | Permissions |
|---|---|
| **Donor** | Create donation requests, accept available requests, manage personal requests, and contribute funding. |
| **Volunteer** | Manage donation request statuses and assist with donation activities. |
| **Admin** | Manage users, donation requests, platform activities, and administrative operations. |

---

## 🤖 AI Blood Donation Assistant

VitalBlood includes an AI-powered assistant using Google Gemini.

It helps users understand:

- Blood donor eligibility
- Preparation before donating blood
- The blood donation process
- Post-donation care
- General blood donation safety

The assistant provides educational information and encourages users to consult healthcare professionals for personal medical advice. Final donation eligibility is determined by qualified donation staff.

---

## 💻 Project Structure

```text
VitalBlood/
│
├── api/                  # Express.js Backend
│   └── src/
│       ├── config/
│       ├── middleware/
│       └── modules/
│
├── web/                  # Next.js Frontend
│   ├── app/
│   ├── components/
│   ├── hooks/
│   └── lib/
│
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js
- MongoDB
- npm

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd VitalBlood
```

### 2. Setup Backend

```bash
cd api
npm install
```

Configure the required environment variables in `api/.env`, including MongoDB, authentication, Stripe, Gemini, and image upload credentials.

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd web
npm install
```

Configure the frontend environment variables in `web/.env.local`.

Start the frontend:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:3000
```

---

## 🔒 Security & Access Control

- JWT-based API authentication.
- Role-based authorization.
- Active and blocked user status management.
- Protected donation and funding operations.
- Secure Stripe checkout and webhook integration.

---

## 🚀 Project Status

**Ongoing Development**

VitalBlood is continuously evolving. New features, improvements, and optimizations will be added as development progresses.

---

<p align="center">
  <strong>❤️ Every Drop Counts. Every Donor Matters.</strong>
  <br/>
  <em>Built with care to make blood donation easier and more accessible.</em>
</p>
