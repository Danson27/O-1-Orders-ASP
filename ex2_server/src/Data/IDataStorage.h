#ifndef IDATASTORAGE_H
#define IDATASTORAGE_H

#include <unordered_map>
#include <unordered_set>
using namespace std;

class IDataStorage {
public:
    // Virtual destructor to ensure proper cleanup of derived classes
    virtual ~IDataStorage() = default;

    // Read data from the disc (do this at the beginning of every program)
    virtual void readData(unordered_map<int, unordered_set<int>>& data) = 0;

    // Write data to the disc (do this at the end of every program)
    virtual void writeData(const unordered_map<int, unordered_set<int>>& data) = 0;
};

#endif
