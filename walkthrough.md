# Terminal Chatroom Walkthrough

Your terminal-based chatroom is now ready! Here is a summary of what was built and how you can use and test it for your assignment.

## 1. What was built

We created two Python files in your workspace (`c:\Users\SAI SARVANI\OneDrive\Desktop\chatroom`):

### `server.py`
This acts as the central hub. It opens a socket on `127.0.0.1` (localhost) at port `5555`. It waits for clients to connect, stores their chosen nicknames, and handles distributing any incoming message to all the other connected users.

### `client.py`
This is what each user will run to access the chatroom. Once started, it prompts for a nickname, connects to the server, and then creates two separate threads:
* **The Receive Thread**: Constantly listens for new messages broadcasted by the server and prints them.
* **The Write Thread**: Waits for the user to type something in the terminal and sends it to the server.

## 2. How to run it

To test your new chatroom, follow these steps exactly as your professor asked:

1. **Start the Server:**
   Open a terminal, navigate to your folder, and run the server. This terminal window will need to stay open.
   ```powershell
   cd "C:\Users\SAI SARVANI\OneDrive\Desktop\chatroom"
   python server.py
   ```
   You should see: `Server is listening on 127.0.0.1:5555...`

2. **Connect the First Client:**
   Open a *second* new terminal window, navigate to the folder, and run the client:
   ```powershell
   cd "C:\Users\SAI SARVANI\OneDrive\Desktop\chatroom"
   python client.py
   ```
   It will ask you to `Choose your nickname:`. Enter a name (e.g., "Alice").

3. **Connect a Second Client:**
   Open a *third* new terminal window, and do the same:
   ```powershell
   cd "C:\Users\SAI SARVANI\OneDrive\Desktop\chatroom"
   python client.py
   ```
   Enter a different nickname (e.g., "Bob").

4. **Communicate!**
   Now, in any of your client terminal windows, you can simply type a message and press <kbd>Enter</kbd>. You will see the message immediately appear in the other client windows, just like a real chatroom!

> [!TIP]
> If a user hits `Ctrl+C` to quit, or closes their terminal window, the server will safely remove them from the list and print a "[Nickname] left the chat!" message to everyone else.
