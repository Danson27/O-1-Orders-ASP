#ifndef FILESTORAGE_H
#define FILESTORAGE_H

#include "IDataStorage.h"
#include <unordered_map>
#include <unordered_set>
#include <string>

using namespace std;


class FileStorage : public IDataStorage {
    private:
        string filename; // The name of the file to read/write data from/to
    public:
        // Constructor to initialize the filename
        explicit FileStorage(const string& filename);

        // Helper function to parse a line of text into a key and a set of values
        pair<int, unordered_set<int>> parseLine(const string& line);

        // Read data from the disc (do this at the beginning of every program)
        void readData(unordered_map<int, unordered_set<int>>& data);

        // Write data to the disc (do this at the end of every program)
        void writeData(const unordered_map<int, unordered_set<int>>& data);

};


#endif