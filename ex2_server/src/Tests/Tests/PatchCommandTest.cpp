#include <gtest/gtest.h>
#include "PatchCommand.h"
#include "MockIO.h"
#include <unordered_map>
#include <unordered_set>

TEST(PatchCommandTest, Returns204OnSuccess) {
    // 1. Setup: User 1 ALREADY exists with product 101
    std::unordered_map<int, std::unordered_set<int>> data_map;
    data_map[1] = {101};
    
    PatchCommand cmd(data_map);
    MockIO mockIo;
    cmd.set_io(&mockIo);

    // 2. Act: Add products 102 and 103 to existing User 1
    cmd.set_user_input("1 102 103");
    cmd.execute();

    // 3. Assert: User 1 should now have 3 total products (101, 102, 103)
    ASSERT_EQ(data_map[1].size(), 3);
    EXPECT_TRUE(data_map[1].count(102));
    EXPECT_TRUE(data_map[1].count(103));
    
    // 4. Assert: Exact network output requested by PDF
    EXPECT_EQ(mockIo.captured_output, "204 No Content\n");
}

TEST(PatchCommandTest, Returns404IfUserDoesNotExist) {
    // 1. Setup: Empty database (no users)
    std::unordered_map<int, std::unordered_set<int>> data_map;
    
    PatchCommand cmd(data_map);
    MockIO mockIo;
    cmd.set_io(&mockIo);

    // 2. Act: Try to patch User 999
    cmd.set_user_input("999 101");
    cmd.execute();

    // 3. Assert: Output should be 404 because User 999 was never POSTed
    EXPECT_EQ(mockIo.captured_output, "404 Not Found\n");
}