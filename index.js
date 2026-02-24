
let socket = null;
let currentConversationId = null;
let myUserId = null;

function connectSocket() {
  const token = document.getElementById("token").value;
    // Decode JWT payload (no verification, just for display)
  const payload = JSON.parse(atob(token.split('.')[1]));
  myUserId = payload.userId; // ✅ store it
  console.log(io);
  socket = io("http://localhost:5000", {
    auth: { token }
  });

  socket.on("connect", () => {
    console.log("Connected:", socket.id);
    console.log("My UserId: ", myUserId);
  });

  socket.on("new_message", (message) => {
    console.log("new_message received:", message);
    appendMessage(message);
  });

  socket.on("messages_read", (data) => {
    alert("Messages read by user: " + data.userId);
  });

  socket.on("user_typing", (data) => {
    console.log("User typing:", data.userId);
  });

  socket.on("disconnect", () => {
    console.log("Disconnected");
  });
}

function joinConversation() {
  currentConversationId = document.getElementById("conversationId").value;
  socket.emit("join_conversation", currentConversationId);
  console.log("Joined conversation:", currentConversationId);
}

function sendMessage() {
  const content = document.getElementById("messageInput").value;
  console.log("Sending message:", { conversationId: currentConversationId, content });
  socket.emit("send_message", {
    conversationId: currentConversationId,
    content: content
  });

  document.getElementById("messageInput").value = "";
}

function fetchMessages() {
  const token = document.getElementById("token").value;
  const conversationId = document.getElementById("conversationId").value;

  fetch(`http://localhost:5000/api/chat/conversations/${conversationId}/messages`, {
    headers: {
      "Authorization": "Bearer " + token
    }
  })
  .then(res => res.json())
  .then(data => {
    document.getElementById("messages").innerHTML = "";
    data.data.forEach(msg => appendMessage(msg));
  });
}

function markAsRead() {
  const token = document.getElementById("token").value;
  const conversationId = document.getElementById("conversationId").value;

  fetch(`http://localhost:5000/api/chat/conversations/${conversationId}/read`, {
    method: "PUT",
    headers: {
      "Authorization": "Bearer " + token
    }
  })
  .then(res => res.json())
  .then(() => {
    console.log("Marked as read");
  });
}

function appendMessage(message) {
  const div = document.createElement("div");

  // ✅ Compare against userId, not socket.id
  if (myUserId && message.senderId === myUserId) {
    div.className = "me";
  } else {
    div.className = "other";
  }

  div.innerText = message.senderId + ": " + message.content;
  document.getElementById("messages").appendChild(div);
}
