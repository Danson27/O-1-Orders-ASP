#ifndef MOCKIO_H
#define MOCKIO_H

#include "IDefaultIO.h"
#include <string>

class MockIO : public IDefaultIO {
public:
    std::string captured_output;

    std::string read() override {
        return ""; 
    }

    void write(const std::string& text) override {
        captured_output += text; 
    }
};

#endif