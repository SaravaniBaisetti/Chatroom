import socket
import threading
import sys


nickname = input("Choose your nickname: ")


client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)


HOST = '127.0.0.1'
PORT = 9999

try:
    client.connect((HOST, PORT))
except ConnectionRefusedError:
    print("Could not connect to the server. Is it running?")
    sys.exit()


def receive():
    while True:
        try:
            
            message = client.recv(1024).decode('utf-8')
            if message == 'NICK':
               
                client.send(nickname.encode('utf-8'))
            else:
                
                print(message)
        except:
            
            print("An error occurred! Connection to server lost.")
            client.close()
            break

def write():
    while True:
        try:
            user_input = input("")
            
            message = f'{nickname}: {user_input}'
            client.send(message.encode('utf-8'))
        except EOFError:
            break
        except KeyboardInterrupt:
            break


receive_thread = threading.Thread(target=receive)
receive_thread.start()

write_thread = threading.Thread(target=write)
write_thread.start()
