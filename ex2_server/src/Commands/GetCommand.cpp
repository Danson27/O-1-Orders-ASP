#include "GetCommand.h"
#include <sstream>
using namespace std;

GetCommand::GetCommand(std::unordered_map<int, std::unordered_set<int>>& data) : data_map(data) {
    this->data_map=data;
    this->rl=new RecommendationLogic(data);
}

void GetCommand::execute() {
        // Assuming user_input is in the form of "userId productId"
    istringstream stream(user_input);
    int userId;
    int productId;
    string extra;

    if (!(stream >> userId)) {
        io->write("400 Bad Request\n");
        return;
    }

    if (!(stream >> productId)) {
        io->write("400 Bad Request\n");
        return;
    }

    if (stream >> extra) {
        io->write("400 Bad Request\n");
        return;
    }

    if (data_map.find(userId) == data_map.end()) {
        io->write("404 Not Found\n");
        return;
    }

    string response = "200 Ok\n\n";
    // Call getRecommendations with the parsed userId and productId
    vector<int> recommendations = rl->getRecommendations(userId, productId);

    for (int recommendedProduct : recommendations) {
        response += to_string(recommendedProduct);
        response += " ";
    }

    response += "\n";

    io->write(response);

}

void GetCommand::set_user_input(std::string input) {
    user_input = input;
}

void GetCommand::set_io(IDefaultIO* io_ptr) {
    io = io_ptr;
}