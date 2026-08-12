# 🚀 Nexora

### Personal Learning & Productivity Tracker

Nexora is a web-based learning and productivity tracker designed to help students **plan their learning, break large goals into smaller tasks, track study activities, and maintain a structured learning journey**.

The core idea of Nexora is:

> **Plan → Break Down → Execute → Track → Improve**

---

## ✨ Core Features

### 📅 Monthly Plans → Daily Plans

The main feature of Nexora is its **structured planning system**.

Instead of directly creating random daily tasks, the user first creates a **monthly learning plan** and then breaks that plan into smaller, achievable daily activities.

```text
                MONTHLY PLAN
                     │
                     ▼
          Break into smaller goals
                     │
        ┌────────────┼────────────┐
        ▼            ▼            ▼
     Week 1        Week 2       Week 3 ...
        │            │            │
        ▼            ▼            ▼
   Daily Tasks   Daily Tasks   Daily Tasks
        │            │            │
        └────────────┼────────────┘
                     ▼
               Study & Complete
                     │
                     ▼
              Study History
```

### How the planning works

1. **Create a Monthly Plan**

   * Define what you want to learn during the month.
   * Organize the major learning goals.

2. **Break the Monthly Plan into Daily Plans**

   * Divide larger goals into smaller daily activities.
   * Make the learning workload manageable.

3. **Complete Daily Tasks**

   * Work on the planned activities each day.
   * Track the tasks that have been completed.

4. **Maintain Study History**

   * Completed study activities are recorded.
   * Previous learning activities can be reviewed.

This creates a connection between **long-term planning and daily execution**.

---

## 📋 Daily Tasks

Daily Tasks are created from the learning plan and represent the activities that need to be completed during the day.

* Manage daily learning activities
* Track daily tasks
* Complete planned activities
* Keep daily learning organized

---

## 🧠 Topics

Topics represent the **actual concepts the student wants to learn**.

They provide the foundation for creating structured learning plans.

```text
Topics
  ↓
Monthly Plan
  ↓
Daily Plans
  ↓
Daily Tasks
  ↓
Study History
```

---

## 📚 Study History

Study History maintains a record of the user's learning activities.

It helps answer:

* What did I study?
* What did I complete?
* What have I worked on previously?

This gives the student a record of their learning journey instead of starting from zero every day.

---

# 🔄 Nexora Learning Workflow

The complete Nexora workflow can be represented as:

```text
┌──────────────┐
│    TOPICS    │
│ What to learn│
└──────┬───────┘
       │
       ▼
┌────────────────────┐
│   MONTHLY PLANS    │
│ What to achieve    │
│    this month      │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│    DAILY PLANS     │
│ Break monthly goal │
│ into daily goals   │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│    DAILY TASKS     │
│ What to do today   │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│   STUDY HISTORY    │
│ What was completed │
└────────────────────┘
```

### 🎯 In simple words

**Topics** define *what to learn*.

**Monthly Plans** define *what to achieve this month*.

**Daily Plans / Tasks** define *what to do today*.

**Study History** records *what has been done*.

---

## 🗄️ Database Structure

Nexora uses **Supabase** as its backend/database platform.

### Current Tables

| Table           | Purpose                       |
| --------------- | ----------------------------- |
| `topics`        | Stores learning topics        |
| `monthly_plans` | Stores monthly learning plans |
| `daily_tasks`   | Stores daily learning tasks   |
| `study_history` | Stores study activity/history |

### Data Relationship

```text
topics
   │
   ▼
monthly_plans
   │
   ▼
daily_tasks
   │
   ▼
study_history
```

---

## 🛠️ Tech Stack

### Frontend

* HTML
* CSS
* JavaScript

### Backend & Database

* Supabase
* PostgreSQL

---

## 🎯 Problem

Students often create large learning goals such as:

> "Learn DSA this month."

But a large goal does not clearly tell them **what to study today**.

This can lead to:

* Unorganized learning
* Inconsistent study
* Difficulty tracking progress
* Large goals becoming overwhelming

---

## 💡 Nexora's Approach

Nexora solves this by converting a large learning goal into smaller steps.

### Example

```text
Monthly Goal
│
├── Learn Arrays
│   ├── Day 1 → Array Basics
│   ├── Day 2 → Traversal
│   ├── Day 3 → Searching
│   └── Day 4 → Practice Problems
│
├── Learn Strings
│   ├── Day 5 → String Basics
│   ├── Day 6 → Operations
│   └── Day 7 → Practice Problems
│
└── Continue...
```

This makes the learning process **structured, actionable, and easier to follow**.

---

## 🌟 Key Concept

Nexora is not simply a to-do list.

It connects **long-term learning goals with daily execution and study records**.

```text
              BIG GOAL
                 │
                 ▼
          MONTHLY PLAN
                 │
                 ▼
          DAILY PLANNING
                 │
                 ▼
          DAILY EXECUTION
                 │
                 ▼
          STUDY HISTORY
```

---

## 👨‍💻 Project

**Nexora — Personal Learning & Productivity Tracker**

Built to help students turn **big learning goals into small, actionable daily steps**.

---

### ⭐ Plan Less. Learn Better. Stay Consistent.
