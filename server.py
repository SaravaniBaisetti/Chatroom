import socket
import threading
import sqlite3
from datetime import datetime

HOST = '127.0.0.1'
PORT = 9999
DB_FILE = 'chat.db'

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
server.bind((HOST, PORT))
server.listen()

clients = []
nicknames = []


def init_db():
    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        cursor.execute(
            '''
            CREATE TABLE IF NOT EXISTS chats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                sender TEXT NOT NULL,
                message TEXT NOT NULL
            )
            '''
        )
        conn.commit()


def save_chat(sender, message):
    timestamp = datetime.utcnow().isoformat(sep=' ', timespec='seconds')
    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO chats (timestamp, sender, message) VALUES (?, ?, ?)',
            (timestamp, sender, message)
        )
        conn.commit()


def save_join(nickname):
    save_chat('Server', f'{nickname} joined the chat!')


def save_leave(nickname):
    save_chat('Server', f'{nickname} left the chat!')


def send_history(client, limit=50):
    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        cursor.execute(
            'SELECT timestamp, sender, message FROM chats ORDER BY id DESC LIMIT ?',
            (limit,)
        )
        rows = cursor.fetchall()

    for timestamp, sender, message in reversed(rows):
        history_line = f'[{timestamp}] {sender}: {message}'
        try:
            client.send(history_line.encode('utf-8'))
        except Exception:
            break


def broadcast(message):
    for client in clients:
        try:
            client.send(message)
        except Exception:
            pass


def handle(client):
    while True:
        try:
            message_bytes = client.recv(1024)
            if message_bytes:
                message_text = message_bytes.decode('utf-8', errors='replace')
                sender, sep, body = message_text.partition(': ')
                if sep:
                    save_chat(sender, body)
                else:
                    save_chat('Unknown', message_text)
                broadcast(message_bytes)
            else:
                remove_client(client)
                break
        except Exception:
            remove_client(client)
            break


def remove_client(client):
    if client in clients:
        index = clients.index(client)
        clients.remove(client)
        client.close()
        nickname = nicknames[index]
        save_leave(nickname)
        broadcast(f'{nickname} left the chat!'.encode('utf-8'))
        nicknames.remove(nickname)
        print(f'{nickname} has disconnected.')


def receive():
    init_db()
    print(f'Server is listening on {HOST}:{PORT}...')
    while True:
        client, address = server.accept()
        print(f'Connected with {address}')

        client.send('NICK'.encode('utf-8'))
        nickname = client.recv(1024).decode('utf-8')

        nicknames.append(nickname)
        clients.append(client)

        print(f'Nickname of new client is {nickname}')
        send_history(client)
        save_join(nickname)
        broadcast(f'{nickname} joined the chat!'.encode('utf-8'))
        client.send('Connected to the server!'.encode('utf-8'))

        thread = threading.Thread(target=handle, args=(client,))
        thread.start()


if __name__ == '__main__':
    receive()
