

# 🏥 WeCare — Client

**A Next-Gen Telehealth & Specialist Care Booking Platform**

WeCare is a healthcare platform designed to make accessing healthcare services easier and more convenient. Patients can discover medical specialists, explore available consultation slots, book appointments, make secure online payments, and receive preliminary health guidance through an AI-powered health assistant.

The platform provides dedicated dashboards for Patients, Doctors/Operators, and Administrators to manage healthcare services efficiently.

## 🌐 Live Website

- **Live Client:** [Add your deployed frontend URL]
- **Server Repository:** [Add your WeCare-Server GitHub URL]
- **Client Repository:** [Add your WeCare-Client GitHub URL]

## 🖼️ Project Preview

![WeCare Homepage](./public/images/wecare-homepage.png)

## ✨ Key Features

### 🔐 Authentication & Authorization

- User registration and login.
- Google authentication.
- Role-based access for Patients, Doctors/Operators, and Administrators.
- Protected routes and dashboard access.
- Secure authentication and session management.

### 👤 Patient Features

- Search specialists by department, medical condition, and location.
- Filter doctors by consultation fees.
- View specialist profiles and verification status.
- Explore available consultation slots.
- Book online or in-person appointments.
- View upcoming and completed appointments.
- Track appointment status.
- View payment history and receipts.
- Cancel eligible appointments.
- Manage personal profiles.

### 🩺 Doctor / Operator Features

- Manage professional profiles.
- Create, update, and remove consultation slots.
- Manage patient appointment queues.
- View patient information and medical history.
- Update appointment progress.
- Manage consultation notes and digital prescriptions.
- View earnings and appointment analytics.

### 🛡️ Admin Features

- Manage users and roles.
- Review doctor registration applications.
- Verify doctor credentials and certificates.
- Approve or reject doctor applications.
- Suspend or reactivate accounts.
- Manage medical departments.
- Monitor appointments and transactions.
- View platform analytics.

### 🤖 AI Health Assistant

- Provides preliminary health guidance based on user-provided symptoms.
- Suggests relevant medical departments or specialists.
- Helps users understand possible next steps.
- Does not replace professional medical advice or provide a medical diagnosis.

### 📅 Appointment & Payment

- Appointment slot availability management.
- Booking conflict prevention.
- Secure Stripe payment integration.
- Payment confirmation and history.
- Appointment status updates based on verified payment information.

### 🎯 Additional Features

- Responsive design for desktop, tablet, and mobile.
- Light and dark theme support.
- Specialist wishlist.
- Downloadable consultation invoices.
- Contact and support form.
- Toast notifications for user feedback.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | ShadCN UI |
| Animations | Framer Motion |
| Icons | Lucide React |
| Authentication | Better Auth |
| Payment | Stripe |
| API Communication | Fetch API / Axios |
| Deployment | Vercel |

## 📦 Dependencies

The project uses the following main dependencies:

- `next`
- `react`
- `react-dom`
- `typescript`
- `tailwindcss`
- `framer-motion`
- `lucide-react`
- `better-auth`
- `stripe`

Additional UI, form validation, notification, and utility packages may be included according to the implementation.

## 🚀 Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone YOUR_CLIENT_REPOSITORY_URL
```

### 2️⃣ Navigate to the Project Directory

```bash
cd WeCare-Client
```

### 3️⃣ Install Dependencies

```bash
npm install
```

### 4️⃣ Configure Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_API_URL=YOUR_SERVER_API_URL
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=YOUR_STRIPE_PUBLISHABLE_KEY
```

Add any other environment variables required by your actual authentication and application configuration.

### 5️⃣ Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6️⃣ Build for Production

```bash
npm run build
```

### 7️⃣ Start Production Server

```bash
npm start
```

## 🔑 Demo Credentials

Use the following credentials to explore the platform after configuring the demo accounts.

| Role | Email | Password |
|---|---|---|
| Admin | [Admin Email] | [Admin Password] |
| Doctor / Operator | [Doctor Email] | [Doctor Password] |
| Patient | [Patient Email] | [Patient Password] |

*Replace these placeholders with your actual deployed demo credentials. Never publish private or production account credentials.*

## 🗺️ Application Routes

Example frontend route structure:

| Route | Description |
|---|---|
| `/` | Homepage |
| `/about` | About WeCare |
| `/contact` | Contact and support |
| `/doctors` | Find specialists |
| `/doctors/[id]` | Specialist details |
| `/login` | User login |
| `/register` | User registration |
| `/dashboard/patient` | Patient dashboard |
| `/dashboard/operator` | Doctor / Operator dashboard |
| `/dashboard/admin` | Admin dashboard |
| `/profile` | User profile |
| `/ai-assistant` | AI Health Assistant |

*Routes may differ depending on the final implementation.*

## 💳 Payment Integration

WeCare uses Stripe for online appointment payments.

**Payment Flow:**

1. Patient selects an available consultation slot.
2. Client requests a payment session from the server.
3. Server creates a Stripe Checkout Session.
4. Patient completes the payment through Stripe.
5. Server verifies payment status through Stripe webhook events.
6. Appointment status is updated only after server-side payment verification.

The client-side success redirect is not treated as proof of payment.

## 🧠 AI Integration

The AI Health Assistant integrates with an AI SDK to provide preliminary symptom guidance and specialist recommendations.

**Possible Integrations:**

- Gemini API SDK
- Vercel AI SDK
- OpenAI SDK
- Anthropic SDK

AI API keys and sensitive credentials must remain on the server side.

## 🔒 Security

- Protected routes based on user roles.
- Secure authentication.
- Server-side authorization checks.
- Environment variables for sensitive configuration.
- No secret API keys exposed in client-side code.
- Payment verification handled by the server.
- Input validation and error handling.

## 🚀 Deployment

The frontend is designed to be deployed on **Vercel**.

**Before Deployment:**

1. Configure the production server API URL.
2. Add the required environment variables.
3. Verify authentication configuration.
4. Configure the production payment publishable key.
5. Test all protected routes.
6. Verify API communication and CORS configuration.
7. Test the production build.

## 👩‍💻 Author

**Tahera Akter**

- GitHub: [TaheraScript](https://github.com/TaheraScript)
- LinkedIn: [Tahera Akter](https://www.linkedin.com/in/taherascript/)
- Portfolio: [Visit Portfolio](https://portfolio-tahera-akter.vercel.app/)

---

**🏥 WeCare — Making Healthcare More Accessible.**

