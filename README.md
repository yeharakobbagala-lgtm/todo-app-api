# InfinityTask // Premium Spring Boot & SPA Task Dashboard

Welcome to **InfinityTask**, a modern, highly responsive Java Spring Boot To-Do application built with a decoupled architecture. 

It features a high-performance **REST API backend** and a fluid **Single Page Application (SPA) dashboard** styled with a premium, clean **Purple & White visual theme** containing glassmorphic panels, animated background gradient glow orbs, and rich typography.

---

## ✨ Features Overview

### 1. 📂 Core Task Management
- **Add Tasks**: Add a title, detailed description, and due date.
- **Edit Tasks**: Modify any task details instantly using a beautiful glassmorphic modal popup dialog.
- **Fast Status Toggling**: Check off tasks directly in the list to mark them as completed with custom micro-animations.
- **Delete Tasks**: Safely delete tasks from the system with smooth fade-out card transitions.

### 2. ⏱️ Integrated Focus Countdown Timer (Pomodoro Clock)
- **Time Presets**: Focus intervals built directly into the performance dashboard with quick-select options for **25 minutes** (standard study/work), **10 minutes**, or **5 minutes** (break focus).
- **Interactive Toggles**: Fluid "Start/Pause" and "Reset" controls.
- **Web Audio Alert**: Dynamically synthesizes a soft A5 pitch notification beep using your browser's native **Web Audio API** upon countdown completion (completely offline, requiring no external audio file downloads).

### 3. 📅 Live Due-Date Countdowns
- Calculates exact date arithmetic on the client side in real-time, labeling task cards with highly visual status pills:
  - 🔴 **Overdue**: Flashing red badge showing exactly how many days a task is overdue (e.g. `Overdue by 3 days`).
  - 🟠 **Due Today**: Amber warning badge labeled `Due Today`.
  - 🟣 **Future**: Soft lavender countdown displaying remaining time (e.g. `2 days remaining` or `1 day remaining`).

### 4. 📊 Performance Analytics
- **Aggregated Statistics**: Live metrics reporting **Total Tasks**, **Pending Tasks**, and **Completed Tasks**.
- **Linear Progress Bar**: An animated progress fill bar updating in real-time as you complete tasks.
- **Animate Counters**: Beautiful numbers that tick upwards on start and changes.

---

## 🛠️ Technology Stack & Architecture

- **Backend Engine**: 
  - **Java 11** & **Spring Boot 2.7.18** (fully optimized for local Java 11 setups).
  * **Spring Data JPA** & **Hibernate** for database mapping.
  * **Spring MVC / REST Controllers** providing standard CRUD JSON endpoints.
  * **Global Exception Handler** returning standardized error JSON payloads on validation failures.
- **Frontend SPA**: 
  * Semantic **HTML5**, **Vanilla Javascript** (`fetch` API), and **Custom CSS Variables**.
  * Dynamic icon rendering using **Lucide Icons** CDN.
- **Dual Database Profiles**:
  * **H2 Database (Default)**: Embedded, persistent local database (`./data/todo_db`). Requires no installation and works out-of-the-box!
  * **MySQL Database**: Fully configured profile supporting schema auto-generation, enabled with a single profile switch.

---

## 📁 Clean Directory Map

```text
todo-app/
├── pom.xml                     # Maven Dependency & Build configuration
├── mvnw.cmd                    # Windows Command-line Executor
├── mvnw                        # Unix Shell Command-line Executor
└── src/
    ├── main/
    │   ├── java/com/example/todo/
    │   │   ├── TodoApplication.java             # Main startup class with success banners
    │   │   ├── model/Todo.java                  # JPA Database Entity
    │   │   ├── repository/TodoRepository.java    # Database Query Ledger (Spring Data JPA)
    │   │   ├── service/TodoServiceImpl.java     # Core CRUD & Stats Calculation Logic
    │   │   ├── controller/TodoRestController.java# JSON REST API Mapping
    │   │   └── exception/                       # Safe Error Formatters
    │   └── resources/
    │       ├── application.properties           # Default Database Profile (H2 Settings)
    │       ├── application-mysql.properties     # MySQL Database Connection Settings
    │       ├── schema.sql                       # Backup MySQL Database Layout Script
    │       └── static/                          # Decoupled Web SPA Assets
    │           ├── index.html                   # Dashboard Template Outline
    │           ├── css/style.css                # Premium Purple & White visual styles
    │           └── js/app.js                    # SPA State Manager, Fetch Engine & Focus Clock
    └── test/                                    # Standard test suites
```

---

## 🚀 How to Run the Application Locally

You can launch this application easily using the built-in **Maven Wrapper**!

### Option A: Running with local H2 Database (Default)
This works **instantly** without needing MySQL installed or running:
1. Open PowerShell or Command Prompt.
2. Navigate to your project directory:
   ```powershell
   d:
   cd D:\.projects\todo-app
   ```
3. Start the application:
   ```powershell
   ./mvnw.cmd spring-boot:run
   ```
4. Look for the custom success log banner in your terminal:
   ```text
   ==========================================================================
      🚀 INFINITYTASK ENGINE STARTED SUCCESSFULLY!
   ==========================================================================
      Open your web browser (Chrome, Edge, Firefox) and type:
      👉 http://localhost:8080
   ==========================================================================
   ```
5. Open your web browser and go to:
   👉 **`http://localhost:8080`**
6. You can access the embedded H2 Web Console to view database tables at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:file:./data/todo_db`, Username: `sa`, Password: `password`).

---

### Option B: Running with local MySQL Database
1. Ensure your local MySQL server is active.
2. Create the target schema using your preferred MySQL client:
   ```sql
   CREATE DATABASE IF NOT EXISTS `todo_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Open [application-mysql.properties](file:///D:/.projects/todo-app/src/main/resources/application-mysql.properties) and update the `spring.datasource.username` and `spring.datasource.password` lines with your actual MySQL credentials.
4. Launch the application in your terminal with the `mysql` profile active:
   ```powershell
   ./mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=mysql
   ```
5. Navigate to **`http://localhost:8080`** in your browser. All tasks will save directly into your MySQL server!
