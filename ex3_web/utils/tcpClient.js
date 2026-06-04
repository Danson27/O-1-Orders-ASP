// The 'net' module is built directly into Node.js. 
// It provides the low-level TCP socket API.
const net = require('net');

/**
 * Opens a socket to the C++ server, sends a command, and returns the response.
 * We wrap this in a Promise so the rest of the web app can use 'await'.
 */
function sendCommandToCPP(command) {
    return new Promise((resolve, reject) => {
        
        // 1. Initialize the raw TCP socket
        const client = new net.Socket();
        
        // 2. Grab the environment variables from your docker-compose.yml
        // If they don't exist (like if you run it locally without Docker), default to 8080 and localhost.
        const port = process.env.EX2_PORT || 8080;
        const host = process.env.EX2_HOST || '127.0.0.1';
        
        let responseData = '';

        // 3. Open the connection
        client.connect(port, host, () => {
            console.log(`[TCP Bridge] Connected to C++ Server. Sending: ${command}`);
            // Send the raw string command. The \n ensures the C++ server knows the command is done.
            client.write(command + '\n');
        });

        // 4. Listen for the mathematician's answer
        client.on('data', (chunk) => {
            // Data comes back as raw buffer bytes, so we convert it to a string
            responseData += chunk.toString();
            
            // Once we have our answer, hang up the phone (close the socket)
            client.destroy(); 
        });

        // 5. When the connection fully closes, resolve the Promise with the final answer
        client.on('close', () => {
            resolve(responseData.trim());
        });

        // 6. Error handling (e.g., if the C++ server crashed)
        client.on('error', (err) => {
            console.error('[TCP Bridge] Network Error:', err.message);
            reject(err);
        });
    });
}

// Export the function so Dan can use it in his controllers
module.exports = {
    sendCommandToCPP
};