#include "FileStorage.h"
#include <fstream>
#include <sstream>
using namespace std;

// The Constructor: Assigns the filename to our private variable
FileStorage::FileStorage(const string& file) {
    filename = file;
}

pair<int, unordered_set<int>> FileStorage::parseLine(const string& line) {
    int userID;
    unordered_set<int> orderHistory;

    // Turn the string into a readable line
    stringstream ss(line);
    
    // Dummy variable to hold the ':'
    char colon;

    // Extract the userID and the colon from the line
    ss >> userID >> colon;

    // Extract the order IDs from the line and insert them into the order history set
    int orderID;
    while (ss >> orderID) {
        orderHistory.insert(orderID);
    }

    // Return the userID and the order history as a pair
    return {userID, orderHistory};
}


// Skeleton for readData
void FileStorage::readData(unordered_map<int, unordered_set<int>>& data) {
    // Open the input file stream
    ifstream inFile(filename);

    // Check if the file exists and is open
    if (!inFile.is_open()) {
        return;
    }

    // While there are still lines to read, read them one by one
    string line;
    while (getline(inFile, line)) {
        // Parse the line to extract the key and the set of values
        pair<int, unordered_set<int>> parsedLine = parseLine(line);
        int userID = parsedLine.first;
        unordered_set<int> orderHistory = parsedLine.second;

        // Insert the key and values into the data map
        data[userID] = orderHistory;

    }

    // Close the file stream
    inFile.close();
}

// Skeleton for writeData
void FileStorage::writeData(const unordered_map<int, unordered_set<int>>& data) {
    // Open the output file stream
    ofstream outFile(filename);

    // Iterate through the data map
    for (const auto& entry : data) {
        int userID = entry.first;
        const unordered_set<int>& orderHistory = entry.second;

        // For each user id, write the user id followed by a colon and then a space
        outFile << userID << ": ";

        // Iterate through each unordered set of products and write it with a space after it
        for (const auto& orderID : orderHistory) {
            outFile << orderID << " ";
        }

        // Add a new line after each user id and their order history
        outFile << endl;
    }

    // Close the file stream
    outFile.close();
}

