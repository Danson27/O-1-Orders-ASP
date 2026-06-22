#ifndef HELPCOMMAND_H
#define HELPCOMMAND_H

#include "IDefaultIO.h"
#include <string>
#include "ICommands.h"

class HelpCommand : public ICommands {
private:
    std::string user_input;
    IDefaultIO* io;

public:
    HelpCommand();
    void execute() override;
    void set_user_input(std::string input) override;
    void set_io(IDefaultIO* io) override;
};

#endif