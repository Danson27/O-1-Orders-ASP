#include "DeleteCommand.h"
#include <sstream>
#include <vector>

DeleteCommand::DeleteCommand(std::unordered_map<int, std::unordered_set<int>>& data)
    : data_map(data) {}

void DeleteCommand::execute() {
    std::istringstream ss(user_input);
    int userId, productId;
    std::vector<int> productsToDelete;

    if (!(ss >> userId)) {
        io->write("400 Bad Request\n");
        return;
    }

    while (ss >> productId) {
        productsToDelete.push_back(productId);
    }

    if (productsToDelete.empty() || !ss.eof()) {
        io->write("400 Bad Request\n");
        return;
    }

    if (data_map.find(userId) == data_map.end()) {
        io->write("404 Not Found\n");
        return;
    }

    for (int id : productsToDelete) {
        if (data_map[userId].find(id) == data_map[userId].end()) {
            io->write("404 Not Found\n");
            return;
        }
    }

    for (int id : productsToDelete) {
        data_map[userId].erase(id);
    }

    io->write("204 No Content\n");
}

void DeleteCommand::set_user_input(std::string input) {
    user_input = input;
}

void DeleteCommand::set_io(IDefaultIO* io_ptr) {
    io = io_ptr;
}