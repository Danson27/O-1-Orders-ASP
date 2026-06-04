#ifndef POSTCOMMAND_H
#define POSTCOMMAND_H

#include "ICommands.h" 
#include "IDefaultIO.h"
#include <string>
#include <unordered_map>
#include <unordered_set>

class PostCommand : public ICommands {
private:
    std::unordered_map<int, std::unordered_set<int>>& data_map;
    std::string user_input;
    IDefaultIO* io = nullptr;

public:
    // Constructor taking the database reference
    PostCommand(std::unordered_map<int, std::unordered_set<int>>& data);

    // Override the interface methods
    void execute() override;
    void set_user_input(std::string input) override;
    void set_io(IDefaultIO* io_ptr) override;
};

#endif