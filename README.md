# 💰 FinTrack

Take control of your money. Understand your spending. Build better financial habits.

FinTrack is a modern personal finance management application designed to make tracking income, expenses, budgets, and financial habits simple, visual, and intuitive.

📦 **Repository:** https://github.com/Adi20-06/FinTrack

---

## ✨ Why FinTrack?

Managing money shouldn't mean fighting with spreadsheets.

FinTrack brings your financial information into one clean dashboard so you can quickly answer:

💸 Where is my money going?  
📊 How much am I spending?  
🎯 Am I staying within my budget?  
💰 How much am I saving?

Instead of simply recording transactions, FinTrack helps turn financial data into useful insights and better financial decisions.

---

## 🚀 Features

### 💳 1. Expense & Income Tracking

Record your income and expenses and keep your financial transactions organized in one place.

- Add income
- Add expenses
- Track transaction amounts
- Record transaction details
- Maintain financial history

### 🎯 2. Financial Goals

Set personal financial goals and track your progress toward achieving them.

**Examples:**

💰 Save ₹50,000  
💻 Buy a new laptop  
✈️ Plan a vacation  
🎓 Save for education  
🏠 Build an emergency fund

FinTrack helps transform financial intentions into measurable goals.

**Goal Tracking**

Goal: New Laptop

| Target Amount | ₹80,000 |
|---|---:|
| Saved | ₹52,000 |
| Remaining | ₹28,000 |
| Progress | 65% |

### 📊 3. Financial Dashboard

Get a quick overview of your financial activity from a centralized dashboard.

The dashboard can provide insights such as:

- 💰 Total income
- 💸 Total expenses
- 🏦 Current balance
- 🎯 Goal progress
- 📈 Spending trends
- 🗂️ Expense categories

Everything important is available at a glance.

### 🗂️ 4. Categorized Transactions

Organize expenses into meaningful categories to understand where your money is going.

**Examples:**

🍔 Food  
🚗 Transportation  
🛍️ Shopping  
🏠 Bills  
🎮 Entertainment  
📚 Education  
💊 Health  
📦 Others

Categorization makes spending patterns easier to understand.

### 📈 5. Spending Analytics

Turn transaction data into meaningful financial insights.

**Analyze:**

- Monthly spending
- Category-wise expenses
- Income vs expenses
- Spending patterns
- Savings progress

Visual representations make complex financial information easier to understand.

### 🎯 6. Budget Management

Create spending limits and monitor your expenses against your planned budget.

**For example:**

| Category | Amount |
|---|---:|
| Monthly Budget | ₹20,000 |
| Food | ₹4,500 |
| Transport | ₹2,000 |
| Shopping | ₹3,500 |
| Entertainment | ₹1,500 |
| Others | ₹2,000 |
| Total Spent | ₹13,500 |
| Remaining | ₹6,500 |

This helps users stay within their financial limits.

### 🔎 7. Easy Transaction Management

Manage financial records efficiently.

Users can:

- Add transactions
- View transactions
- Search transactions
- Filter transactions
- Update records
- Delete records

### 📱 8. Responsive Interface

Designed to provide a smooth experience across different screen sizes.

Whether you're using:

💻 Desktop  
📱 Mobile  
🖥️ Tablet

FinTrack aims to keep the experience simple and accessible.

### 🧠 9. Better Financial Awareness

FinTrack isn't only about recording numbers.

It helps users understand:

Where money comes from → Where money goes → How money can be managed better

The ultimate goal is to encourage better financial habits and smarter decisions.

---

## 🧠 The Idea Behind FinTrack

Most people know how much they earn, but don't always know where their money goes.

FinTrack follows a simple flow:

```text
             ┌──────────────────┐
             │     💰 Income    │
             └────────┬─────────┘
                      │
                      ▼
             ┌──────────────────┐
             │  💳 Transactions │
             └────────┬─────────┘
                      │
             ┌────────┴─────────┐
             ▼                  ▼
      ┌─────────────┐    ┌─────────────┐
      │ 💸 Expenses │    │ 💰 Savings  │
      └──────┬──────┘    └──────┬──────┘
             │                  │
             └────────┬─────────┘
                      ▼
             ┌──────────────────┐
             │  📊 Analytics    │
             │   & Insights     │
             └────────┬─────────┘
                      │
                      ▼
             ┌──────────────────┐
             │ 🎯 Financial     │
             │     Goals        │
             └──────────────────┘
```

**The FinTrack Philosophy**

Track → Understand → Plan → Improve → Achieve

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| 🎨 Frontend | React.js |
| ⚙️ Backend | Node.js + Express.js |
| 🗄️ Database | MySQL (TiDB Cloud) |
| 📊 Charts | Chart.js |
| 🔐 Authentication | JWT |
| 🌐 Frontend Hosting | Vercel |
| ☁️ Backend Hosting | Render |

---

## 🏗️ Project Structure

```text
FinTrack/
│
├── 📁 frontend/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── ...
│
├── 📁 backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── ...
│
├── 📄 README.md
└── 📄 ...
```

The structure above is illustrative. Refer to the actual repository for the complete project structure.

---

## ⚡ Getting Started

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/Adi20-06/FinTrack.git
cd FinTrack
```

### 2️⃣ Install Dependencies

Install the frontend and backend dependencies separately:

```bash
cd frontend
npm install
```

```bash
cd ../backend
npm install
```

### 3️⃣ Configure Environment Variables

Create the required `.env` files and configure the environment variables.

**Backend configuration:**

```env
DB_HOST=your_database_host
DB_PORT=4000
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=fintrack
```

**Frontend configuration:**

```env
VITE_API_URL=http://localhost:5000/api
```

Make sure sensitive information such as API keys, database credentials, and secret keys are never committed to GitHub.

### 4️⃣ Start the Application

Start the backend:

```bash
cd backend
npm start
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

The frontend should then be available at the local development URL provided by Vite.

---

## 🚀 Deployment

FinTrack is deployed using cloud hosting services for the frontend, backend, and database.

### 🌐 Live Application

**Frontend:** [Add your Vercel deployment URL here]

**Backend API:** https://fintrack-1-k61x.onrender.com

### ☁️ Deployment Architecture

| Component | Hosting Platform | Technology |
|---|---|---|
| 🎨 Frontend | Vercel | React + Vite |
| ⚙️ Backend | Render | Node.js + Express.js |
| 🗄️ Database | TiDB Cloud Starter | MySQL-compatible |

### 🎨 Frontend Deployment (Vercel)

- Root Directory: `frontend`
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

**Environment Variable:**

```env
VITE_API_URL=https://fintrack-1-k61x.onrender.com/api
```

### ⚙️ Backend Deployment (Render)

- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`

The backend database configuration is managed using environment variables in the Render dashboard.

**Environment Variables:**

```env
DB_HOST=your_tidb_host
DB_PORT=4000
DB_USER=your_tidb_username
DB_PASSWORD=your_tidb_password
DB_NAME=fintrack
```

### 🗄️ Database Deployment (TiDB Cloud)

FinTrack uses TiDB Cloud Starter with MySQL compatibility for cloud database hosting.

- Database Name: `fintrack`
- Connection: Secure cloud connection
- SSL: Enabled

Database credentials are securely configured through Render environment variables and are not stored in the GitHub repository.

---

## 📸 Screenshots

### 🏠 Dashboard

Add your dashboard screenshot here.

![FinTrack Dashboard](screenshots/dashboard.png)

### 💸 Transactions

Add your transaction page screenshot here.

![Transactions](screenshots/transactions.png)

### 🎯 Financial Goals

Add your goals screenshot here.

![Financial Goals](screenshots/goals.png)

### 📊 Analytics

Add your analytics screenshot here.

![Analytics](screenshots/analytics.png)

---

## 🎯 What FinTrack Helps You Achieve

FinTrack is designed to help users:

💰 Track their income and expenses  
📊 Understand their spending habits  
🎯 Set realistic financial goals  
📈 Monitor financial progress  
💸 Control unnecessary spending  
🏦 Improve saving habits  
🧠 Make better financial decisions

**The ultimate goal:**

Don't just track your money. Make your money work smarter for you.

---

## 🔮 Future Improvements

Some exciting improvements that can be added:

🤖 AI-powered spending insights  
📱 Dedicated mobile application  
🔔 Budget alerts & notifications  
📄 Automatic bank statement import  
💡 Personalized saving recommendations  
📊 Advanced financial reports  
☁️ Cloud synchronization  
🔐 Enhanced authentication & security  
🌍 Multi-currency support  
📅 Recurring transaction support  
🎯 Advanced goal planning  
📈 Investment tracking

---

## 🤝 Contributing

Contributions are welcome!

If you have an idea that could make FinTrack better:

1. Fork the repository
2. Create a new branch

```bash
git checkout -b feature/YourFeature
```

3. Make your changes
4. Commit your changes

```bash
git commit -m "Add: new feature"
```

5. Push to your branch

```bash
git push origin feature/YourFeature
```

6. Open a Pull Request 🎉

---

## 🐛 Issues & Suggestions

Found a bug or have an idea?

Feel free to open an Issue in the repository and describe:

🐛 The problem  
🔁 Steps to reproduce it  
💡 Suggested improvement  
📸 Screenshots, if applicable

Your feedback can help make FinTrack better.

---

## 👨‍💻 Author

**Adi**

🎓 Information Science Engineering

🔗 GitHub: [@Adi20-06](https://github.com/Adi20-06)

---

## ⭐ Support FinTrack

If you find FinTrack useful or interesting:

⭐ Star the repository  
🍴 Fork the project  
🐛 Report issues  
💡 Suggest improvements

Every star and contribution helps! ❤️

---

# 💰 FinTrack

Your money. Your goals. Your decisions.

Track it. Plan it. Achieve it. 🚀

**Made with ❤️ and code.**
