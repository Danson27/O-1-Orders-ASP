// #include <gtest/gtest.h>
// #include <sstream>
// #include <fstream>
// #include <cstdio>
// #include "RecommendCommand.h"
// #include "HelpCommand.h"
// #include "AddCommand.h"
// #include "RecommendationLogic.h"
// #include <unordered_map>
// #include <unordered_set>


// TEST(HelpCommandTest, PrintsExpectedHelpText) {
//     HelpCommand cmd;
//     cmd.set_user_input("help");

//     std::stringstream buffer;
//     std::streambuf* old = std::cout.rdbuf(buffer.rdbuf());

//     cmd.execute();

//     std::cout.rdbuf(old);

//     std::string expected =
//         "add [userid] [productid1] [productid2] …\n"
//         "recommend [userid] [productid]\n"
//         "help\n";

//     EXPECT_EQ(buffer.str(), expected);
// }

// // Test case for AddCommand
// TEST(AddCommandTest, AppendsInputToInMemoryData) {
//     // Create an unordered_map to store the user data in memory
//     std::unordered_map<int, std::unordered_set<int>> data_map;

//     // Create the AddCommand object and pass the in-memory data map
//     AddCommand cmd(data_map);

//     // Set the user input (e.g., "1 100 101 102")
//     cmd.set_user_input("1 100 101 102");
//     cmd.execute();  // Execute the command to add the data

//     // Check that data_map has the expected data
//     ASSERT_EQ(data_map.size(), 1);  // Only 1 user
//     ASSERT_TRUE(data_map.find(1) != data_map.end());  // Check that user 1 is in the map
//     ASSERT_EQ(data_map[1], std::unordered_set<int>({100, 101, 102}));  // Verify product IDs for user 1
// }

// // Test case for AddCommand with multiple users
// TEST(AddCommandTest, AppendsMultipleUsers) {
//     // Create an unordered_map to store the user data in memory
//     std::unordered_map<int, std::unordered_set<int>> data_map;

//     // Create the AddCommand object and pass the in-memory data map
//     AddCommand cmd(data_map);

//     // Add data for user 1
//     cmd.set_user_input("1 100 101 102");
//     cmd.execute();

//     // Add data for user 2
//     cmd.set_user_input("2 200 201 202");
//     cmd.execute();

//     // Check that data_map contains both users
//     ASSERT_EQ(data_map.size(), 2);  // There should be 2 users
//     ASSERT_TRUE(data_map.find(1) != data_map.end());  // Check that user 1 is in the map
//     ASSERT_TRUE(data_map.find(2) != data_map.end());  // Check that user 2 is in the map

//     // Verify product IDs for both users
//     ASSERT_EQ(data_map[1], std::unordered_set<int>({100, 101, 102}));  // Verify products for user 1
//     ASSERT_EQ(data_map[2], std::unordered_set<int>({200, 201, 202}));  // Verify products for user 2
// }
// std::string capture_output(std::function<void()> func) {
//     std::ostringstream output;
//     std::streambuf* old_buf = std::cout.rdbuf();
//     std::cout.rdbuf(output.rdbuf());  // Redirect std::cout to output stream
//     func();  // Call the function that prints to std::cout
//     std::cout.rdbuf(old_buf);  // Restore original std::cout buffer
//     return output.str();
// }
// // Test case for RecommendCommand
// TEST(RecommendCommandTest, TestRecommendations) {
//     // Prepare the test data (UserID -> Products watched)
//     std::unordered_map<int, std::unordered_set<int>> data = {
//         {1, {100, 101, 102, 103}},
//         {2, {101, 102, 104, 105, 106}},
//         {3, {100, 104, 105, 107, 108}},
//         {4, {101, 105, 106, 107, 109, 110}},
//         {5, {100, 102, 103, 105, 108, 111}},
//         {6, {100, 103, 104, 110, 111, 112, 113}},
//         {7, {102, 105, 106, 107, 108, 109, 110}},
//         {8, {101, 104, 105, 106, 109, 111, 114}},
//         {9, {100, 103, 105, 107, 112, 113, 115}},
//         {10, {100, 102, 105, 106, 107, 109, 110, 116}}
//     };

//     // Create RecommendCommand instance and pass the data
//     RecommendCommand recommendCommand(data);

//     // Set the user input (User 1, product 104)
//     recommendCommand.set_user_input("1 104");

//     // Capture the output from execute()
//     std::string output = capture_output([&]() { recommendCommand.execute(); });

//     // Define the expected output (this is the second image, expected output)
//     std::string expected_output = "Recommended products: 105 106 111 110 112 113 107 108 109 114 \n";

//     // Check if the output matches the expected output
//     EXPECT_EQ(output, expected_output);
// }