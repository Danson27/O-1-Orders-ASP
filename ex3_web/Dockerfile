# Use a lightweight Node.js image compatible with your system architecture
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json first to leverage Docker caching
COPY package*.json ./

# Install Express and any other dependencies
RUN npm install

# Copy the rest of your web server code into the container
COPY . .

# Expose the standard port for the Express API
EXPOSE 3000

# Start the server (ensure your main file in package.json is named index.js)
CMD ["node", "app.js"]