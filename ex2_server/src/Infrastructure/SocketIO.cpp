#include "SocketIO.h"
#include <sys/socket.h>
#include <unistd.h>
#include <cstring>

using namespace std;

// Constructor takes the connected phone line
SocketIO::SocketIO(int clientSocket) : clientSocket(clientSocket) {}

// Destructor hangs up the phone when the program ends
SocketIO::~SocketIO() {
    close(clientSocket);
}

string SocketIO::read() {
    char buffer[4096] = {0}; // Buffer to hold incoming data
    memset(buffer, 0, sizeof(buffer)); // Zero out the buffer memory
    int bytesRead = recv(clientSocket, buffer, sizeof(buffer) - 1, 0);

    if (bytesRead <= 0) {
        return "CLIENT_DISCONNECTED";
    }

    string received(buffer);

    // --- THE INPUT NEWLINE FIX ---
    // The client sends commands ending in '\n'. We must strip '\n' and '\r' 
    // so the application logic (like exact string matching for "GET") works cleanly.
    while (!received.empty() && (received.back() == '\n' || received.back() == '\r')) {
        received.pop_back();
    }

    return received;
}

void SocketIO::write(const string& text) {
    string output = text;
    if (output.empty() || output.back() != '\n') {
        output += '\n'; // Ensure the output ends with a newline for the client
    }
    send(clientSocket, output.c_str(), output.size(), 0);
}