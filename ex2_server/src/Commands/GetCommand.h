#ifndef GETCOMMAND_H
#define GETCOMMAND_H

#include "RecommendationLogic.h"
#include "ICommands.h"
#include "IDefaultIO.h"
#include <string>
#include <unordered_map>
#include <unordered_set>

class GetCommand : public ICommands {
private:
    std::unordered_map<int, std::unordered_set<int>>& data_map;
    std::string user_input;
    IDefaultIO* io = nullptr;
    RecommendationLogic* rl;


public:
    GetCommand(std::unordered_map<int, std::unordered_set<int>>& data);
    void execute() override;
    void set_user_input(std::string input) override;
    void set_io(IDefaultIO* io_ptr) override;
};

#endif