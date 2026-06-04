import socket
import sys

def main():
    # 1. Command-Line Initialization (No Prompts)
    if len(sys.argv) != 3:
        print("Usage: python3 client.py <server_ip> <port>")
        sys.exit(1)

    server_ip = sys.argv[1]
    port = int(sys.argv[2])

    # 2. Establish the Persistent TCP Connection
    # AF_INET = IPv4, SOCK_STREAM = TCP
    try:
        client_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        client_socket.connect((server_ip, port))
        print(f"Connected to {server_ip} on port {port}")
    except ConnectionRefusedError:
        print("Error: Could not connect to the server. Is it running?")
        sys.exit(1)

    # 3. The "Dumb" Pipeline Loop
    try:
        while True:
            # Block and wait for the user to type something
            command = input()
            
            # If the user types 'exit' or 'quit', break the loop cleanly
            if command.strip().lower() in ['exit', 'quit']:
                break

            # The server expects commands to end with a newline!
            command_to_send = command + '\n'
            
            # Send the raw bytes over the TCP socket
            client_socket.sendall(command_to_send.encode('utf-8'))

            # Block and wait for the server's response (up to 4096 bytes)
            response = client_socket.recv(4096).decode('utf-8')
            
            if not response:
                print("Server closed the connection.")
                break

            # Print exactly what the server sent back (using end='' because the server already sends a \n)
            print(response, end='')

    except KeyboardInterrupt:
        print("\nClient terminating...")
    finally:
        # Always clean up the socket descriptor when done
        client_socket.close()

if __name__ == "__main__":
    main()