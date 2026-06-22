#include <gtest/gtest.h>
#include "DeleteCommand.h"
#include "MockIO.h"
#include <unordered_map>
#include <unordered_set>

TEST(DeleteCommandTest, Returns204AndRemovesProducts) {
    std::unordered_map<int, std::unordered_set<int>> data_map;
    data_map[1] = {101, 102, 103};
    
    DeleteCommand cmd(data_map);
    MockIO mockIo;
    cmd.set_io(&mockIo);

    cmd.set_user_input("1 101 103");
    cmd.execute();

    ASSERT_EQ(data_map[1].size(), 1);     // Only 1 product should remain
    EXPECT_TRUE(data_map[1].count(102));  // 102 survived
    EXPECT_EQ(mockIo.captured_output, "204 No Content\n");
}

TEST(DeleteCommandTest, Returns404IfUserDoesNotExist) {
    std::unordered_map<int, std::unordered_set<int>> data_map; // Empty DB
    
    DeleteCommand cmd(data_map);
    MockIO mockIo;
    cmd.set_io(&mockIo);

    cmd.set_user_input("999 101");
    cmd.execute();

    EXPECT_EQ(mockIo.captured_output, "404 Not Found\n");
}