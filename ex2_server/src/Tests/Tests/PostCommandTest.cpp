#include <gtest/gtest.h>
#include "PostCommand.h"
#include "MockIO.h"
#include <unordered_map>
#include <unordered_set>

// Test 1: POST should succeed if the user does NOT exist
TEST(PostCommandTest, Returns201CreatedOnSuccess) {
    std::unordered_map<int, std::unordered_set<int>> data_map; // Empty map
    PostCommand cmd(data_map);
    MockIO mockIo;
    cmd.set_io(&mockIo); 

    cmd.set_user_input("1 101 102");
    cmd.execute();  

    ASSERT_EQ(data_map.size(), 1);
    EXPECT_EQ(mockIo.captured_output, "201 Created\n");
}

// Test 2: POST should fail (404) if the user ALREADY exists
TEST(PostCommandTest, Returns404IfUserAlreadyExists) {
    std::unordered_map<int, std::unordered_set<int>> data_map;
    data_map[1] = {99}; // Setup: User 1 is already in the database
    
    PostCommand cmd(data_map);
    MockIO mockIo;
    cmd.set_io(&mockIo); 

    cmd.set_user_input("1 101 102");
    cmd.execute();  

    // Assert: We get a 404, and the user's data was NOT changed
    EXPECT_EQ(mockIo.captured_output, "404 Not Found\n");
    EXPECT_EQ(data_map[1].size(), 1); // Should still only have product 99
}