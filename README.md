# 🩺 WeCare — Telehealth & Specialist Care Booking Platform

**Better access to trusted healthcare, all in one place.**

WeCare is a full-stack, role-based healthcare booking and telehealth platform that connects patients with medical specialists, clinics, and diagnostic services. Patients can discover specialists, review consultation details, book in-person or online appointments, manage their medical records, and receive AI-guided preliminary health information. Doctors and clinic operators manage schedules, patient queues, consultations, and earnings, while administrators oversee doctor verification, users, appointments, and platform activity.

- 🔗 **Live Demo:** [https://we-care-gamma-bay.vercel.app/]
- 💻 **Client repo:** [https://github.com/TaheraScript/We-Care]
- ⚙️ **Server repo:** [https://github.com/TaheraScript/WeCare-Server]

> **Note:** This repository contains the **Next.js client**. The Express.js + MongoDB API is maintained in the separate `WeCare-Server` repository. Refer to each repository's README for its own setup instructions.

## 📸 Project Screenshot

![WeCare Homepage](./public/images/wecare-homepage.png)

## ✨ Key Features

1. **🔐 Authentication & roles** — Email/password and Google authentication through BetterAuth; role-based access for Patients, Doctors/Operators, and Admins. Admin registration is not publicly available.
2. **🩺 Specialist discovery** — Browse registered specialists and discover verified featured doctors; search and filter by department, medical condition where available, location, and consultation fee.
3. **📅 Appointment booking** — View available doctor slots and book in-person or online consultations.
4. **👤 Patient dashboard** — Review upcoming and completed appointments, appointment statuses, payment history, receipts, prescriptions, and consultation records.
5. **🩺 Operator dashboard** — Manage appointment slots, patient queues, consultation progress, prescriptions, consultation notes, and earnings.
6. **🛡️ Admin dashboard** — Review doctor applications and credentials, approve or reject applications, manage users and roles, manage departments, and review platform analytics and transactions.
7. **💳 Stripe payments** — Continue appointment payments through Stripe Checkout; payment status is confirmed by the backend using verified Stripe webhook events.
8. **🤖 AI Health Assistant** — Submit symptoms or health-related questions and receive preliminary guidance and suitable department or specialist recommendations, with a clear medical disclaimer.
9. **📄 Consultation documents** — View consultation notes and prescriptions; download the optional appointment invoice PDF when implemented.
10. **⭐ Saved specialists** — Save and manage preferred specialists.
11. **📨 Contact and support** — Submit support requests through the contact form.
12. **🎨 Responsive experience** — Responsive layouts, shadcn/ui components, Tailwind CSS v4, Framer Motion animations, Lucide React icons, and clear loading, empty, and error states.
13. **🌗 Theme preference** — Optional dark/light theme toggle with a persisted preference, when implemented.

## 🧰 Tech Stack

| Category | Technologies |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| UI | shadcn/ui, Tailwind CSS v4 |
| Icons | lucide-react |
| Animation | framer-motion |
| Authentication | Better Auth (MongoDB adapter), JWT for API authorization |
| Database | MongoDB Atlas |
| Payments | Stripe Checkout + verified webhooks (server-side) |
| AI | Configured provider SDK (e.g. Gemini, Vercel AI SDK, OpenAI, or Anthropic) |
| Image hosting | ImgBB integration through the backend |
| Deployment | Vercel |

**Server repo:** Node.js, Express.js, TypeScript, MongoDB Atlas, BetterAuth-compatible JWT verification, Stripe, and the selected AI SDK.

## 📦 Dependencies

Some of the main packages used in this project include:

`next`, `react`, `react-dom`, `typescript`, `better-auth`, `tailwindcss`, `framer-motion`, `lucide-react`, and the shadcn/ui dependencies used by the application.

The complete list of dependencies and development dependencies can be found in `package.json`.

## 🚀 Getting Started (Client)

### 1. Clone the repository

```bash
git clone [https://github.com/TaheraScript/We-Care]
