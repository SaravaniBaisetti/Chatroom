import sqlite3
import sys

DB_FILE = 'chat.db'


def fetch_history(limit=None):
    query = 'SELECT id, timestamp, sender, message FROM chats ORDER BY id ASC'
    if limit is not None:
        query = 'SELECT id, timestamp, sender, message FROM chats ORDER BY id ASC LIMIT ?'

    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        if limit is not None:
            cursor.execute(query, (limit,))
        else:
            cursor.execute(query)
        return cursor.fetchall()


def main():
    limit = None
    if len(sys.argv) > 1:
        try:
            limit = int(sys.argv[1])
            if limit <= 0:
                raise ValueError
        except ValueError:
            print('Usage: python view_history.py [max_rows]')
            sys.exit(1)

    try:
        rows = fetch_history(limit)
    except sqlite3.OperationalError as exc:
        print(f'Error accessing {DB_FILE}: {exc}')
        print('Make sure the server has created the database and you are in the correct folder.')
        sys.exit(1)

    if not rows:
        print('No chat history found.')
        return

    for chat_id, timestamp, sender, message in rows:
        print(f'[{chat_id}] {timestamp} | {sender}: {message}')


if __name__ == '__main__':
    main()
