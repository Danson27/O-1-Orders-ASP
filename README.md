# O(1) Orders

A full-stack mobile ordering platform developed by Eli, Liran, and Dan as a semester-long Computer Science class project at Bar-Ilan University. O(1) Orders streamlines the restaurant ordering process, featuring a dedicated customer app for placing orders and a comprehensive admin dashboard for managing restaurants, live menus, and incoming order statuses.


## 🛠 Tech Stack
* **Frontend:** React Native (Expo)
* **Backend:** Node.js, Express
* **Database:** MongoDB
* **Architecture:** MVC (Model-View-Controller)
* **Deployment/Environment:** Docker

---

## 🚀 How to Run the Project

Our environment is fully containerized to ensure a seamless setup process. Ensure you have **Docker Desktop** and **Android Studio** (or another mobile emulator) installed before beginning.

### 1. Clone the Repository
    git clone https://github.com/Danson27/O-1-Orders-ASP
    cd O-1-Orders-ASP

### 2. Start the Backend Services
We use Docker to manage the backend database and API services.
1. Open **Docker Desktop**.
2. Run the following command in the root directory to build and start the containers in detached mode:
    ```bash
    docker compose up -d
    ```
    
*(Note: To completely reset the database and wipe cached users/orders, you can run `docker compose down -v` followed by `docker compose up -d`).*

### 3. Launch the Mobile Application
1. Open **Android Studio** and navigate to **More Actions > Virtual Device Manager**.
2. Start your preferred Android emulator.
3. In a new terminal tab, navigate to the mobile directory and start the Expo server:
    ```bash
    cd ex5_mobile
    npx expo start
    ```
    
4. Press **`a`** in the terminal to launch the application on the Android emulator.

---

## 🔄 Development Workflow

Our team utilized an Agile-inspired workflow to maintain rapid iteration and code quality throughout the semester. 

* **Task Management:** We organized our development cycles into sprints, tracking feature implementation and bug tracking using Jira.
* **Architecture:** The codebase strictly adheres to the MVC design pattern, ensuring a clean separation of concerns between our database schemas, API routing logic, and mobile UI components.
* **Version Control:** We maintained an active Git repository, utilizing feature branches to develop discrete components (e.g., admin dashboard, cart logic, authentication) before reviewing and integrating them into the main branch.
