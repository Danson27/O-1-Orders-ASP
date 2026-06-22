#include "app.h"

#include <sstream>

CommandType stringToCommandType(const std::string& commandStr) {
    std::string upperCmd = commandStr;
    for (size_t i = 0; i < upperCmd.length(); ++i) {
        if (upperCmd[i] >= 'a' && upperCmd[i] <= 'z') {
            upperCmd[i] = upperCmd[i] - ('a' - 'A');
        }
    }

    if (upperCmd == "HELP") {
        return CommandType::HELP;
    }
    if (upperCmd == "POST") {
        return CommandType::POST;
    }
    if (upperCmd == "PATCH") {
        return CommandType::PATCH;
    }
    if (upperCmd == "DELETE") {
        return CommandType::DELETE;
    }
    if (upperCmd == "GET") {
        return CommandType::GET;
    }
    return CommandType::INVALID;
}

static void parseInput(
    const std::string& fullInput,
    CommandType& type,
    std::string& arguments
) {
    std::stringstream ss(fullInput);
    std::string commandStr;

    ss >> commandStr;
    std::getline(ss, arguments);

    if (!arguments.empty() && arguments[0] == ' ') {
        arguments.erase(0, 1);
    }

    type = stringToCommandType(commandStr);
}

void runApplication(
    CommandManager& commandManager,
    FileStorage& fileStorage,
    IDefaultIO* defaultIO,
    std::unordered_map<int, std::unordered_set<int>>& data
) {
    while (true) {
        std::string fullInput = defaultIO->read();

        if (fullInput == "CLIENT_DISCONNECTED") {
            break;
        }

        if (fullInput.empty()) {
            continue;
        }

        CommandType type;
        std::string arguments;
        parseInput(fullInput, type, arguments);

        auto* command = commandManager.get_command(type);

        if (command == nullptr) {
            defaultIO->write("400 Bad Request\n");
            continue;
        }

        command->set_user_input(arguments);
        command->set_io(defaultIO);
        command->execute();

        fileStorage.writeData(data);
    }
}