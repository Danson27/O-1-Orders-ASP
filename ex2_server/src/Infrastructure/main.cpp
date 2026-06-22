#include "app.h"
#include "CommandManager.h"
#include "FileStorage.h"
#include "SocketIO.h"
#include "TCPServer.h"
#include <iostream>
#include <unordered_map>
#include <unordered_set>
#include <unistd.h> // for close()

using namespace std;

int main(int argc, char* argv[]) {
    // Check for the port argument
    if (argc != 2) {
        cerr << "Usage: " << argv[0] << " <port_number>" << endl;
        return 1;
    }

    try {
        int port = stoi(argv[1]);

        // 1. Initialize Application Data
        unordered_map<int, unordered_set<int>> data;
        FileStorage fileStorage("data/user_information.txt");
        fileStorage.readData(data);
        CommandManager commandManager(data);

        // 2. Set up the TCP server
        TCPServer server(port);

        while (true) {
            int client_socket = server.waitForClient(); // Freezes here until client connects

            // 3. Hook up the network IO to your application logic
            SocketIO socketIO(client_socket);
            IDefaultIO* defaultIO = &socketIO;

            // 4. Run the application loop
            runApplication(commandManager, fileStorage, defaultIO, data);
        }
    } catch (const exception& e) {
        cerr << "Fatal error: " << e.what() << endl;
        return 1;
    }
    return 0;
}
