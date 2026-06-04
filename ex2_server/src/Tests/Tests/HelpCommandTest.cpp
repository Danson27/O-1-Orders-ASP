#include <gtest/gtest.h>
#include "HelpCommand.h"
#include "MockIO.h"
#include <string>

TEST(HelpCommandTest, PrintsAlphabeticalHelpWithArguments) {
    // 1. Setup
    HelpCommand cmd;
    MockIO mockIo;
    cmd.set_io(&mockIo);

    // 2. Act
    cmd.execute();

    // 3. Assert
    // We use a raw string literal (R"(... )") to make sure we don't 
    // miss any formatting or accidental spaces.
    std::string expected_output = 
        "DELETE, arguments: [userid] [productid1] [productid2] ...\n"
        "GET, arguments: [userid] [productid]\n"
        "PATCH, arguments: [userid] [productid1] [productid2] ...\n"
        "POST, arguments: [userid] [productid1] [productid2] ...\n"
        "help\n";

    EXPECT_EQ(mockIo.captured_output, expected_output);
}