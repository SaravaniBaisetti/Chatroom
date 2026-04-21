# Terminal-Based Chatroom Built With Python Sockets

To meet the requirements of your assignment, we can build a lightweight and relatively simple chatroom using Python. Python is great for this because it has built-in `socket` and `threading` libraries that allow us to easily manage multiple users simultaneously without installing any external packages. 

## Proposed Architecture

We will create two separate Python files in your workspace (`c:\Users\SAI SARVANI\OneDrive\Desktop\chatroom`).

### 1. `server.py` (The Chatroom Host)
- **Role:** This script will be run first in its own terminal. It acts as the central hub (the "chatroom" itself).
- **Functionality:** 
  - It will bind to your local IP address (`127.0.0.1`) and a specific port (e.g., `5555`).
  - It will continuously listen for incoming connections from clients.
  - When clients send messages, the server will receive them and "broadcast" (forward) them to all the other connected clients so everyone can see the chat.

### 2. `client.py` (The User)
- **Role:** You will run this script in multiple different terminals to simulate multiple people joining the chatroom.
- **Functionality:** 
  - When started, it will ask the user to choose a username/nickname.
  - It will connect to the server.
  - It will use two parallel "threads": one thread will be dedicated purely to waiting for and printing new messages coming from the server, and the other thread will allow you to type and send messages to the server simultaneously.

## Implementation Details

#### [NEW] `server.py`
This will contain the core logic for accepting client socket connections, storing active clients in a list, and broadcasting data back and forth.

#### [NEW] `client.py`
This will contain the logic for connecting to the server socket and handling terminal inputs concurrently with receiving messages. 

## Open Questions

> [!IMPORTANT]
> - Do you have any specific requirements from your professor regarding what language this should be built in? (I've proposed Python, as it is standard and already installed on your laptop).
> - Are there any extra features needed for the assignment (e.g., getting a "User left the chat" notification, colored text in the terminal, etc.)?

## Verification Plan

### Manual Verification
1. I will provide the code for both files.
2. We'll run `python server.py` in one terminal window.
3. We'll open two (or more) additional terminal windows and run `python client.py` in each.
4. We will enter different names and verify that messages typed in one client terminal appear in the others.
