#ifndef SOCKET_IO_H
#define SOCKET_IO_H

#include "IDefaultIO.h"
#include <string>

class SocketIO : public IDefaultIO {
private:
    int clientSocket; // This holds the "phone receiver"

public:
    SocketIO(int clientSocket);
    ~SocketIO() override;

    std::string read() override;
    void write(const std::string& text) override;
};

#endif