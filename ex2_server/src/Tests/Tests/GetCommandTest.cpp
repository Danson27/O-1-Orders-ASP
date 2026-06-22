#include <gtest/gtest.h>
#include "GetCommand.h"
#include "MockIO.h"
#include <unordered_map>
#include <unordered_set>
#include <string>

TEST(GetCommandTest, Returns200OkAndRecommendations) {
    std::unordered_map<int, std::unordered_set<int>> data_map;
    data_map[1] = {101};
    data_map[2] = {101, 102}; // Setup to guarantee a recommendation
    
    GetCommand cmd(data_map);
    MockIO mockIo;
    cmd.set_io(&mockIo);

    cmd.set_user_input("1 101");
    cmd.execute();

    // Verify the strict double-newline header requirement
    std::string expected_header = "200 Ok\n\n";
    EXPECT_EQ(mockIo.captured_output.substr(0, 8), expected_header);
    
    // Verify it actually output a recommendation
    EXPECT_TRUE(mockIo.captured_output.find("102") != std::string::npos);
}

TEST(GetCommandTest, Returns404IfUserDoesNotExist) {
    std::unordered_map<int, std::unordered_set<int>> data_map;
    GetCommand cmd(data_map);
    MockIO mockIo;
    cmd.set_io(&mockIo);

    cmd.set_user_input("999 101");
    cmd.execute();

    EXPECT_EQ(mockIo.captured_output, "404 Not Found\n");
}