#include "HelpCommand.h"
#include <sstream>

HelpCommand::HelpCommand() {
}

void HelpCommand::execute() {
    std::istringstream stream(user_input);
    std::string extra;

    // SYNTAX CHECK: If there is any extra text (like "1" or "me"), reject it.
    if (stream >> extra) {
        io->write("400 Bad Request\n");
        return;
    } 
    
    io->write(
        "DELETE, arguments: [userid] [productid1] [productid2] ...\n"
        "GET, arguments: [userid] [productid]\n"
        "PATCH, arguments: [userid] [productid1] [productid2] ...\n"
        "POST, arguments: [userid] [productid1] [productid2] ...\n"
        "help\n"
    );
}

void HelpCommand::set_user_input(std::string input) {
    user_input = input;
}

void HelpCommand::set_io(IDefaultIO* io_ptr) {
    io = io_ptr;
}