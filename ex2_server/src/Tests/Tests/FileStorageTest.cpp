#include <gtest/gtest.h>
#include "FileStorage.h"
#include <unordered_map>
#include <unordered_set>
#include <fstream>
#include <cstdio>
#include <string>

using namespace std;

// A helper file name specifically for testing so we don't overwrite real data
const string TEST_FILE = "test_database.txt";

// Test 1: The "first run" edge case where the file does not exist yet
TEST(FileStorageTest, ReadNonExistentFile) {
    // Ensure that the file does not exist before the test
    remove(TEST_FILE.c_str());

    FileStorage storage(TEST_FILE);
    unordered_map<int, unordered_set<int>> testData;

    storage.readData(testData);

    EXPECT_TRUE(testData.empty());
}

TEST(FileStorageTest, ReadEmptyFile) {
    // Create an empty file for testing
    ofstream outFile(TEST_FILE);
    outFile.close();

    // Test reading from the empty file
    FileStorage storage(TEST_FILE);
    unordered_map<int, unordered_set<int>> testData;
    
    storage.readData(testData);

    // The data should still be empty since the file is empty
    EXPECT_TRUE(testData.empty());

    // Clean up the test file
    remove(TEST_FILE.c_str());

}

TEST(FileStorageTest, ParseLineValid) {
    FileStorage storage(TEST_FILE);
    auto result = storage.parseLine("1: 101 102 103");
    
    EXPECT_EQ(result.first, 1);
    EXPECT_EQ(result.second.size(), 3);
    EXPECT_TRUE(result.second.find(101) != result.second.end());
    EXPECT_TRUE(result.second.find(102) != result.second.end());
    EXPECT_TRUE(result.second.find(103) != result.second.end());
}

TEST(FileStorageTest, WriteAndReadData) {
    FileStorage storage(TEST_FILE);
    unordered_map<int, unordered_set<int>> dataToWrite;
    dataToWrite[1] = {101, 102};
    dataToWrite[2] = {201};
    
    storage.writeData(dataToWrite);
    
    unordered_map<int, unordered_set<int>> readData;
    storage.readData(readData);
    
    EXPECT_EQ(readData.size(), 2);
    EXPECT_TRUE(readData[1].find(101) != readData[1].end());
    EXPECT_TRUE(readData[1].find(102) != readData[1].end());
    EXPECT_TRUE(readData[2].find(201) != readData[2].end());
    
    remove(TEST_FILE.c_str());
}