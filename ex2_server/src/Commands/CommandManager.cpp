#include "CommandManager.h"

CommandManager::CommandManager(std::unordered_map<int, std::unordered_set<int>>& data) : data_map(data) {
    commands[CommandType::HELP] = new HelpCommand();
    commands[CommandType::POST] = new PostCommand(data_map); // Pass data_map here
    commands[CommandType::PATCH] = new PatchCommand(data_map); // Pass data_map here
    commands[CommandType::DELETE] = new DeleteCommand(data_map); // Pass data_map here
    commands[CommandType::GET] = new GetCommand(data_map); // Pass data_map here
}

CommandManager::~CommandManager() {
    for (auto& pair : commands) {
        delete pair.second;
    }
}

ICommands* CommandManager::get_command(CommandType type) {
    auto it = commands.find(type);
    if (it != commands.end()) {
        return it->second;
    }
    return nullptr;
}