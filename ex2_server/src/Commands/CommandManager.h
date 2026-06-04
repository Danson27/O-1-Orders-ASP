#ifndef COMMANDMANAGER_H
#define COMMANDMANAGER_H

#include "IDefaultIO.h"
#include <unordered_map>
#include "ICommands.h"
#include "CommandType.h"
#include "HelpCommand.h"
#include "PostCommand.h"
#include "PatchCommand.h"
#include "DeleteCommand.h"
#include "GetCommand.h"

class CommandManager {
private:
    std::unordered_map<int, std::unordered_set<int>>& data_map; // Reference to the data
    std::unordered_map<CommandType, ICommands*> commands;
    IDefaultIO* io;

public:
    CommandManager(std::unordered_map<int, std::unordered_set<int>>& data);
    ~CommandManager();
    ICommands* get_command(CommandType type);
};

#endif