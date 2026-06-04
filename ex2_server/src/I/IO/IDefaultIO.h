#ifndef IDEFAULTIO_H
#define IDEFAULTIO_H

#include <string>
using namespace std;

class IDefaultIO {
public:
    // Virtual destructor to ensure proper cleanup of derived classes
    virtual ~IDefaultIO() = default;
    
    // read a line of input from the user
    virtual string read() = 0;

    // write a line of output to the user
    virtual void write(const string& output) = 0;
};

#endif