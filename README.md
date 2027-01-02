# 💰 FinTrack

Take control of your money. Understand your spending. Build better financial habits.

FinTrack is a modern personal finance management application designed to make tracking income, expenses, budgets, accounts, and financial goals simple, visual, and intuitive.

📦 **Repository:** https://github.com/Adi20-06/FinTrack

🌐 **Live Application:** https://fintrack23.vercel.app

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
- Select accounts for transactions
- Maintain financial history
- Automatically update account balances
- Delete transactions with balance adjustments

### 🏦 2. Account Management

Manage multiple financial accounts and monitor their balances.

- Create financial accounts
- View account details
- Track individual account balances
- Link transactions to specific accounts
- Automatically update balances when income or expenses are recorded

### 🎯 3. Financial Goals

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

**Goal Management**

- Create and manage financial goals
- Set target amounts and deadlines
- Add money to goals
- Withdraw saved money
- Track remaining amounts and progress
- Prevent contributions beyond the remaining target
- Prevent withdrawals beyond the saved amount
- Validate goal deadlines and contribution amounts

### 📊 4. Financial Dashboard

Get a quick overview of your financial activity from a centralized dashboard.

The dashboard provides insights such as:

- 💰 Total income
- 💸 Total expenses
- 🏦 Current balance
- 🎯 Goal progress
- 📈 Spending trends
- 🗂️ Expense categories

Everything important is available at a glance.

### 🗂️ 5. Categorized Transactions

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

### 📈 6. Spending Analytics

Turn transaction data into meaningful financial insights.

**Analyze:**

- Monthly spending
- Category-wise expenses
- Income vs expenses
- Spending patterns
- Savings progress

Visual representations make complex financial information easier to understand.

### 🎯 7. Budget Management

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

- Set budgets for expense categories
- Track monthly spending
- Monitor remaining budget amounts
- Keep budgets separated by month

This helps users stay within their financial limits.

### 🔎 8. Easy Transaction Management

Manage financial records efficiently.

Users can:

- Add transactions
- View transactions
- Search transactions
- Filter transactions
- Delete transactions
- Track transaction history

### 🔐 9. Secure User Authentication

FinTrack provides user authentication to keep financial information private.

- User registration
- User login
- Password hashing
- JWT-based authentication
- Protected API routes
- User-specific financial data
- Authorization checks to prevent access to other users' records

### 📱 10. Responsive Interface

Designed to provide a smooth experience across different screen sizes.

Whether you're using:

💻 Desktop  
📱 Mobile  
🖥️ Tablet

FinTrack aims to keep the experience simple and accessible.

### 🧠 11. Better Financial Awareness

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
