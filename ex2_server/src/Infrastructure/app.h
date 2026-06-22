#ifndef APP_H
#define APP_H

#include "CommandType.h"
#include "CommandManager.h"
#include "FileStorage.h"
#include "IDefaultIO.h"

#include <string>
#include <unordered_map>
#include <unordered_set>

CommandType stringToCommandType(const std::string& commandStr);

void runApplication(
    CommandManager& commandManager,
    FileStorage& fileStorage,
    IDefaultIO* defaultIO,
    std::unordered_map<int, std::unordered_set<int>>& data
);

#endif
