FROM gcc:13

RUN apt-get update && apt-get install -y \
    cmake \
    make \
    git \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY . .

RUN cmake -S src/Tests/Tests -B build
RUN cmake --build build

CMD ["ctest", "--test-dir", "build", "--output-on-failure"]
