# VotePulse - Full Stack Voting Application 🚀

## About This Project 🗳️

**VotePulse** is a full-stack voting dashboard system designed for schools, clubs, and organizations to conduct secure and organized digital voting. The platform enables administrators and creators to create both **public** and **private polls** for activities such as:

* School President Elections
* Club Decision Making
* Event Planning Polls
* Team Selections
* Student Council Voting
* Idea and Proposal Selection

The system supports multiple user roles including **Admin**, **Poll Creator**, and **Voter**, allowing institutions to manage elections and decision-making processes efficiently through a modern web-based interface.

---

## Tech Stack 🧩

### Frontend

* React 18
* Vite
* React Router DOM
* Recharts
* lucide-react
* Custom CSS styling

### Backend

* Java 17
* Spring Boot 3.2
* Spring Web
* Spring Data JPA
* H2 Database
* Spring Validation
* Lombok
* Maven

---

## Key Features ⭐

* User Authentication and Authorization
* Role-Based Access Control
  * Admin
  * Poll Creator
  * Voter
* Public and Private Poll Creation
* School Election Management
* Club and Community Voting
* Secure Vote Submission
* Results Dashboard and Analytics
* Candidate Management
* Responsive User Interface
* Protected Routes and Authentication Handling

---

## Architecture Overview 🏗️

VotePulse follows a **full-stack client-server architecture**:

* The **React frontend** handles the user interface, routing, dashboards, and visualization.
* The **Spring Boot backend** provides REST APIs for authentication, poll management, voting, and administration.
* The **H2 Database** stores users, polls, candidates, and voting records.

```text
Frontend (React + Vite)
        ↓ REST API Calls
Backend (Spring Boot REST API)
        ↓
H2 Database
```

---

## Frontend Details 💻

### Main Technologies

* React 18
* Vite
* React Router DOM
* Recharts
* lucide-react

### Frontend Pages

* `AdminDashboard.jsx`
* `CreatorDashboard.jsx`
* `VoterDashboard.jsx`
* `Login.jsx`
* `Signup.jsx`
* `CreatePoll.jsx`
* `PollDetail.jsx`
* `Profile.jsx`

### Components

* `Navbar.jsx`
* `PollCard.jsx`
* `CandidateCard.jsx`
* `StatCard.jsx`
* `PasswordModal.jsx`
* `ProtectedRoute.jsx`
* `EmptyState.jsx`
* `ScrollToTop.jsx`

### Context and Utilities

* `AuthContext.jsx`
* `auth.js`
* `localStorage.js`

---

## Backend Details ⚙️

### Main Technologies

* Java 17
* Spring Boot 3.2
* Spring Data JPA
* Maven
* H2 Database

### Controllers

* `AuthController.java`
* `AdminController.java`
* `PollController.java`
* `VoteController.java`

### Services

* `UserService.java`
* `PollService.java`
* `VoteService.java`
* `AdminService.java`

### Repositories

* `UserRepository.java`
* `PollRepository.java`
* `VoteRepository.java`

### Models

* `UserModel.java`
* `PollModel.java`
* `CandidateModel.java`
* `VoteModel.java`
* `Role.java`

### DTOs

* `LoginRequest.java`
* `SignupRequest.java`
* `VoteRequest.java`
* `ApiResponse.java`

### Configuration

* `CorsConfig.java`

---

## Installation and Setup 🛠️

### Clone the Repository

```bash
git clone <repository-url>
```

### Run Frontend Locally

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

### Run Backend Locally

```bash
cd backend/votepulse-api
mvn clean install
mvn spring-boot:run
```

Backend runs on:

```text
http://localhost:8080
```

---

## API Overview 🔌

### Authentication APIs

* User Signup
* User Login
* Role Validation

### Poll APIs

* Create Poll
* Update Poll
* Get Poll Details
* Fetch Public and Private Polls

### Voting APIs

* Submit Vote
* Fetch Voting Results
* Candidate Management

### Admin APIs

* User Management
* Poll Monitoring
* Dashboard Analytics

---

## Folder Structure 📂

```text
VotePulse/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── pages/
│   │   ├── components/
│   │   ├── context/
│   │   └── utils/
│
├── backend/
│   └── votepulse-api/
│       ├── controllers/
│       ├── services/
│       ├── repositories/
│       ├── models/
│       ├── dto/
│       ├── config/
│       └── VotePulseApiApplication.java
```

---

## Main Concept 💡

The main concept behind VotePulse is to digitize and simplify the voting process for educational institutions and organizations. Traditional voting methods in schools and clubs are often time-consuming and difficult to manage. VotePulse provides a centralized platform where administrators and student leaders can create secure voting sessions for:

* School President Elections
* Club Leadership Selection
* Team Captain Elections
* Student Opinion Polls
* Event Decision Voting
* Idea Selection and Approval

The platform supports both:

* **Public Polls** → Visible to all eligible users
* **Private Polls** → Restricted to selected groups or classes

This system improves transparency, participation, and efficiency while providing real-time result visualization and secure vote management.

---

## Future Improvements 🚀

* JWT Authentication
* Email Verification
* Real-Time WebSocket Voting Updates
* PostgreSQL/MySQL Support
* AI-Based Voting Analytics
* Mobile Application Support
* Multi-School Management
* QR Code Based Voting
* Export Results as PDF/Excel
* Blockchain-Based Vote Verification

---

## Notes 📝

* This project uses the H2 in-memory database for development purposes.
* Backend APIs are connected using REST architecture.
* Frontend routing is protected using authentication middleware and role-based access handling.
* The application is scalable and can be extended for enterprise-level election systems.