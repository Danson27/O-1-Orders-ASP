#include "PatchCommand.h"
#include <sstream>

using namespace std;

PatchCommand::PatchCommand(std::unordered_map<int, std::unordered_set<int>>& data) : data_map(data) {}

void PatchCommand::execute() {
    stringstream ss(user_input);
    int userID;

    // 1. Read the User ID. If it fails, someone typed garbage instead of a number.
    if(!(ss >> userID)) {
        io->write("400 Bad Request\n");
        return;
    }

    int productID;
    unordered_set<int> tempProducts;

    while(ss >> productID) {
        tempProducts.insert(productID);
    }

    // 4. Garbage Check: If it stopped reading before the end of the text, it hit a letter/symbol.
    if (tempProducts.empty() || !ss.eof()) {
        io->write("400 Bad Request\n");
        return;
    }

    // 2. Epic 4 Requirement: 404 Not Found if user doesn't exists
    if(data_map.find(userID) == data_map.end()) {
        io->write("404 Not Found\n");
        return;
    }

    data_map[userID].insert(tempProducts.begin(), tempProducts.end()); // Add the new user and their products to the data map
    io->write("204 No Content\n");
}

void PatchCommand::set_user_input(std::string input) {
    user_input = input;
}

void PatchCommand::set_io(IDefaultIO* io_ptr) {
    io = io_ptr;
}