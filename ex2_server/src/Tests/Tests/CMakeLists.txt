cmake_minimum_required(VERSION 3.10)

project(O1OrdersTests)

set(CMAKE_CXX_STANDARD 11)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)
FetchContent_Declare(
    googletest
    URL https://github.com/google/googletest/archive/refs/tags/release-1.11.0.zip
)

set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

enable_testing()

# Specify the source files for the test executable
add_executable(runTests
    FileStorageTest.cpp
    ../../Data/FileStorage.cpp
)

# Add include directories for the source files
target_include_directories(runTests PRIVATE
    .
    ../../Data
)

# Link GoogleTest libraries
target_link_libraries(runTests
    gtest_main
)

include(GoogleTest)
gtest_discover_tests(runTests)