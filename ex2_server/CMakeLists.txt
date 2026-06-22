cmake_minimum_required(VERSION 3.16)

project(RecommendationProject VERSION 1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Get all cpp files under src
file(GLOB_RECURSE SOURCE_FILES
    CONFIGURE_DEPENDS
    src/*.cpp
)

# Ignore test files inside src
list(FILTER SOURCE_FILES EXCLUDE REGEX ".*/[Tt]est[s]?/.*\\.cpp$")
list(FILTER SOURCE_FILES EXCLUDE REGEX ".*[Tt]est.*\\.cpp$")

add_executable(RecommendationProject ${SOURCE_FILES})

target_include_directories(RecommendationProject PRIVATE
    src
    src/Commands
    src/Data
    src/Infrastructure
    src/Logic
    src/I/IO
)