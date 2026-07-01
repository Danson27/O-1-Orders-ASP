# Getting Started with O(1) Orders

Welcome to **O(1) Orders**! This project, developed by Eli, Liran, and Dan, utilizes a robust containerized architecture to streamline your development experience. Follow the steps below to set up your local environment, launch the backend, and run the mobile application.

## Prerequisites
Ensure you have **Docker Desktop** and **Android Studio** installed and configured on your machine before proceeding.

## Setup Instructions

### 1. Clone and Navigate
First, clone the repository to your local machine and move into the project directory:
* `git clone https://github.com/Danson27/O-1-Orders-ASP`
* `cd O-1-Orders-ASP`

### 2. Launch the Backend
Our project relies on Docker to manage dependencies and services.
* Ensure **Docker Desktop** is running.
* In your terminal, execute the following command to start the services in detached mode:
  * `docker compose up -d`

### 3. Prepare the Android Emulator
To run the mobile application, we utilize an Android emulator via Android Studio:
* Open **Android Studio**.
* Navigate to **More Actions** > **Virtual Device Manager**.
* Click the **Play** button next to your desired Android emulator to launch it.

### 4. Start the Application
Once the emulator is running, start the development server:
* Navigate to the mobile directory: `cd ex5_mobile`.
* Start the Expo development server: `npx expo start`.
* Press **'a'** in the terminal to launch the app on your Android emulator.




Now, youre in. from here, i will show how to use the app using screenshots and descriptions:

**Register A New Account:**

<img width="300" alt="01" src="https://github.com/user-attachments/assets/a3f0cd54-7c2d-410c-9c31-27f0f454afc7" />

<img width="300" alt="03" src="https://github.com/user-attachments/assets/cf2be4a1-fc3c-458b-b987-45ebf229c1c3" />

<img width="300" alt="04" src="https://github.com/user-attachments/assets/17ebb599-e147-4af6-ad5f-73843bf0a6c6" />

<img width="300" alt="05" src="https://github.com/user-attachments/assets/324c892a-f608-4021-86ee-4b42c3db9ee4" />

<img width="300" alt="06" src="https://github.com/user-attachments/assets/c44c30cf-42e8-489d-8623-a88d77ca7b8c" />

**Log in:**

<img width="300" alt="22" src="https://github.com/user-attachments/assets/0ae3dbb1-82a9-4313-8045-8aa3cf73a369" />

**User Dashboard:**

<img width="300" alt="07" src="https://github.com/user-attachments/assets/8340e21d-5e04-40f4-92b1-17f2afe78101" />

**Admin Panel:**

**Create A Restaurant & Add A Product:**

<img width="300" alt="08" src="https://github.com/user-attachments/assets/d3be9fad-d7e8-4ef6-9a43-73ed4574b70f" />

<img width="300" alt="09" src="https://github.com/user-attachments/assets/3fa42a37-27c2-45b6-84ef-d8b681f709f1" />

<img width="300" alt="10" src="https://github.com/user-attachments/assets/cf965520-a296-40be-b790-b52c99b6a3e1" />

**Edit the Restaurant & Product:**

<img width="300" alt="12" src="https://github.com/user-attachments/assets/a2840adb-1a6e-43bf-9b4e-7be76a616a14" />

<img width="300" alt="11" src="https://github.com/user-attachments/assets/cc74be4e-d1cd-4b90-84c7-440df7d57ec6" />

<img width="300" alt="13" src="https://github.com/user-attachments/assets/4ec52760-1a71-44f7-ad40-d6d68bf1ab28" />

**Place an Order:**

<img width="300" alt="14" src="https://github.com/user-attachments/assets/8adf6512-ad01-4af8-ae0c-8b04d795ee97" />

<img width="300" alt="15" src="https://github.com/user-attachments/assets/5cad2b4b-54fd-439b-b311-e727e53ff2f6" />

<img width="300" alt="16" src="https://github.com/user-attachments/assets/7a4e7da8-72d4-4fba-9e39-175ff7efee84" />

<img width="300" alt="17" src="https://github.com/user-attachments/assets/f9fb97c3-cae5-4cce-ab3f-48034d2288ad" />


**As Admin of the Restaurant, Accept the Order, and Mark the Status as Delivered:**

<img width="300" alt="18" src="https://github.com/user-attachments/assets/cbb0a0ce-0788-414b-9673-0e35391ca28a" />

<img width="300" alt="19" src="https://github.com/user-attachments/assets/f3e6e805-bd45-42c2-810e-0f08d4c344ab" />


**Delete Order:**

<img width="300" alt="20" src="https://github.com/user-attachments/assets/0e14adaf-a832-4121-9d97-1d00400b35de" />

<img width="300" alt="21" src="https://github.com/user-attachments/assets/3607b3cd-a6af-4f9b-851b-eb7e2cdccc9f" />

**Delete Restaurants & Products**

<img width="300" alt="23" src="https://github.com/user-attachments/assets/2f7138fd-6ffd-46f2-90e8-41da6ce2183c" />

<img width="300" alt="24" src="https://github.com/user-attachments/assets/90ed47b1-0ccd-4470-9cd2-8179d31590a4" />

<img width="300" alt="25" src="https://github.com/user-attachments/assets/0af276d9-fcee-4a57-a91d-5a02f77f48d1" />

**Additional Features:**

**Sort By Proximity:**

<img width="300" alt="image" src="https://github.com/user-attachments/assets/f77e857c-5202-42a3-82f0-6150bd868fa5" />

**Sort By Rating (High to Low / Low to High):**

<img width="300" alt="image" src="https://github.com/user-attachments/assets/a2741907-360d-4bba-b85a-fef6ab57956e" />

<img width="300" alt="image" src="https://github.com/user-attachments/assets/b7b53f57-73b0-4681-9159-c09494909db9" />

**Filter For Kosher Restautants Only:**

<img width="300" alt="image" src="https://github.com/user-attachments/assets/7d2a44a2-0c7b-4312-a7fe-cf7ade1954d7" />

**Toggle Between Dark Mode and Light Mode**

<img width="300" alt="image" src="https://github.com/user-attachments/assets/e7c13c5a-32d4-4de5-98ce-c203219dd647" />

<img width="300" alt="image" src="https://github.com/user-attachments/assets/32890399-37b8-4903-aa34-d4e6a6b4921d" />



