# Ex4-ASP
## Run Instructions

1. **Start Docker**: Ensure Docker Desktop is open and running.
2. **Launch the Backend (Terminal A)**: 
   Open your first terminal and run the following command to build and start the containers:
   ```bash
   docker compose up --build
3.  **Launch the Client (Terminal B):**:
   Open a second terminal, navigate to the client directory, and start the application:
      ```bash
      cd ex4_client
      npm start

      
## System Architecture Hand-off: O(1) Orders
1. The Current State of the Codebase (What Has Been Built)
The application foundation is fully secured and state-managed. Before you build the new features, here is how the current engine operates:

Stateless Authentication (JWT): We have migrated away from simple ID tracking. The backend now issues cryptographically signed JSON Web Tokens (JWT) upon login. The React frontend stores this token in localStorage, unpacks it locally to read user data, and attaches it as a Bearer token in the Authorization header for all protected API calls.

Role-Based Access Control (RBAC): Users are strictly divided into admin and customer roles. The backend middleware (verifyToken) actively bounces unauthorized requests. The frontend reads the role directly from the decoded JWT to dynamically hide or show privileged UI components (like the Admin dashboard).

Data Models & State: We currently use an in-memory data array structure for our mock database. The frontend Profile.js and Header.js are already perfectly wired to fetch and update user profiles, including physical address strings.

2. Task Brief: Implementing Geolocation
The Objective: Move beyond static text addresses to calculate real-world distances between the user and the restaurants.

How it ties in: Currently, the userModel stores a simple text string for the delivery address. To make this actionable, we need to convert locations into coordinates (Latitude/Longitude) to sort the restaurant feed by proximity.

The Execution Plan:

Step 1: The Browser API (Frontend): Leverage the native HTML5 navigator.geolocation API. When the user loads the app, trigger a prompt to grab their exact coordinates.

Step 2: Coordinate Storage (Backend): Update the restaurantModels to include lat and lng properties for every restaurant in the database.

Step 3: The Distance Math: Write a utility function using the Haversine formula (the standard algorithm for calculating the distance between two points on a sphere).

Step 4: The Integration: When fetching the restaurant list, map over the array, run the Haversine function against the user's coordinates, and append a distance property to each restaurant object before rendering them to the screen.

3. Task Brief: Activating the Search Bar
The Objective: Transform the static input field in the navigation bar into a live, dynamic filter for the restaurant feed.

How it ties in:
The search UI currently lives entirely inside the Header.js component, but the restaurant data it needs to filter lives in a different component (likely your Home.js or RestaurantList.js). This is a classic React state-lifting challenge.

The Execution Plan:

Step 1: State Management: Since Header and the Home feed are sibling components (usually wrapped by App.js), you cannot easily pass data directly between them. You need to create a searchQuery state variable in their closest common parent component (or deploy React Context if the prop-drilling gets too deep).

Step 2: The Event Listener: Attach an onChange handler to the search input in Header.js that constantly updates the searchQuery state with every keystroke.

Step 3: The Dynamic Filter: In the component that renders the restaurants, do not render the raw database array. Instead, apply a .filter() method before the .map().

Example logic: restaurants.filter(rest => rest.name.toLowerCase().includes(searchQuery.toLowerCase()))

Step 4: The Empty State: Ensure there is a clean UI fallback (e.g., "No restaurants found matching 'XYZ'") if the user's search yields zero results.
