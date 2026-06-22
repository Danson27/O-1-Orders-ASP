// Implement
#ifndef ICOMMANDS_H
#define ICOMMANDS_H
#include <string>
#include <unordered_map>
#include <unordered_set>
#include "IDefaultIO.h"

class ICommands
{
    public:
    virtual void execute() = 0;
    virtual void set_user_input(std::string input) = 0;
    
    virtual void set_io(IDefaultIO* io) = 0;
    virtual ~ICommands() = default;
};

#endif