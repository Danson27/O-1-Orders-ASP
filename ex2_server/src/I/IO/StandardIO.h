#ifndef STANDARDIO_H
#define STANDARDIO_H    

#include "IDefaultIO.h"
#include <iostream>
using namespace std;

class StandardIO : public IDefaultIO {
public:

    string read() override {
        string input;
        getline (cin, input);
        return input;
    }


    void write(const string& text) override {
        cout << text;
    }

};

#endif
