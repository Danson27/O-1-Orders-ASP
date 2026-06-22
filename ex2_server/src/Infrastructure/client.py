import socket
import sys

if len(sys.argv) != 3:
    print("Usage: python client.py <server_ip> <server_port>")
    exit(1)

dest_ip = sys.argv[1]

dest_port = int(sys.argv[2])

s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)

s.connect((dest_ip, dest_port))

while True:
    msg = input()

    s.sendall((msg + "\n").encode("utf-8"))

    data = s.recv(4096)

    if not data:
            break
        
    print(data.decode("utf-8"))