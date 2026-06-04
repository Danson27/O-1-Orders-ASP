#ifndef TCPSERVER_H
#define TCPSERVER_H

class TCPServer {
private:
    int server_socket;
    int port;

public:
    TCPServer(int port);
    ~TCPServer();

    // This function will block and wait for Guy B's client, returning the connection ID
    int waitForClient(); 
};

#endif