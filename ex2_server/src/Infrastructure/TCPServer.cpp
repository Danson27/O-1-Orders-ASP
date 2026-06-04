#include "TCPServer.h"
#include <iostream>
#include <sys/socket.h>
#include <netinet/in.h>
#include <unistd.h>
#include <stdexcept>

using namespace std;

TCPServer::TCPServer(int port) : port(port) {
    // 1. Buy the phone
    server_socket = socket(AF_INET, SOCK_STREAM, 0);
    if (server_socket < 0) {
        throw runtime_error("Error creating socket");
    }

    // 2. Configure the door
    struct sockaddr_in server_address;
    server_address.sin_family = AF_INET;
    server_address.sin_addr.s_addr = INADDR_ANY;
    server_address.sin_port = htons(port);

    // 3. Plug it in
    if (::bind(server_socket, (struct sockaddr*)&server_address, sizeof(server_address)) < 0) {
        close(server_socket);
        throw runtime_error("Error binding to port");
    }

    // 4. Turn the ringer on
    if (listen(server_socket, 1) < 0) {
        close(server_socket);
        throw runtime_error("Error listening");
    }

    cout << "Server is listening on port " << port << "..." << endl;
}

TCPServer::~TCPServer() {
    // Hang up the main line when the server shuts down
    if (server_socket >= 0) {
        close(server_socket);
    }
}

int TCPServer::waitForClient() {
    // 5. Pick up the phone
    int client_socket = accept(server_socket, nullptr, nullptr);
    if (client_socket < 0) {
        throw runtime_error("Error accepting connection");
    }
    cout << "Client connected!" << endl;
    return client_socket;
}