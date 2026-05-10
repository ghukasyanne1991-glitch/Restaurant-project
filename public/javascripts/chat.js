document.addEventListener('DOMContentLoaded', () => {
    const socket = io();
    const chatBox = document.getElementById('chat-box');
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const statusIndicator = document.getElementById('status-indicator');

    const senderId = chatBox.getAttribute('data-sender-id');
    const receiverId = chatBox.getAttribute('data-receiver-id');

    chatBox.scrollTop = chatBox.scrollHeight;
    socket.emit('join', senderId);


    socket.emit('check_status', receiverId);

    socket.on('user_status', (data) => {
        if (data.userId == receiverId) {
            statusIndicator.innerText = data.status === 'online' ? '● online' : '○ offline';
            statusIndicator.className = data.status === 'online' ? 'text-success ms-2' : 'text-muted ms-2';
        }
    });

    // --- ОТПРАВКА СООБЩЕНИЯ ---
    function sendMessage() {
        const msg = messageInput.value.trim();
        if (!msg) return;
        socket.emit('send_message', { senderId, receiverId, message: msg });
        appendMessage(msg, true, null);
        messageInput.value = '';
    }

    if (sendBtn) sendBtn.onclick = sendMessage;
    messageInput.onkeypress = (e) => { if (e.key === 'Enter') sendMessage(); };


    socket.on('receive_message', (data) => {
        if (data.senderId == receiverId) {
            appendMessage(data.message, false, data.id);
        }
    });

    // Печатает...
    let typingTimeout;
    messageInput.addEventListener('input', () => {
        socket.emit('typing', { senderId, receiverId });
        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
            socket.emit('check_status', receiverId);
        }, 2000);
    });

    socket.on('display_typing', (data) => {
        if (data.senderId == receiverId) {
            statusIndicator.innerText = 'печатает...';
            statusIndicator.className = 'text-success ms-2 italic';
        }
    });

    // Удаление
    socket.on('message_deleted', (data) => {
        const el = document.getElementById(`msg-${data.messageId}`);
        if (el) el.remove();
    });

    window.deleteMessage = function(messageId) {
        if (!messageId) return alert("This message can be removed after a reboot.");
        if (confirm("Delete message for everyone?")) {
            socket.emit('delete_message', { messageId, receiverId });
            const el = document.getElementById(`msg-${messageId}`);
            if (el) el.remove();
        }
    };

    function appendMessage(msg, isMine, messageId) {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const div = document.createElement('div');
        div.className = `mb-2 ${isMine ? 'text-end' : 'text-start'}`;
        div.id = messageId ? `msg-${messageId}` : '';
        div.innerHTML = `
            <div class="d-inline-block p-2 rounded position-relative shadow-sm ${isMine ? 'bg-primary text-white' : 'bg-light'}">
                ${isMine && messageId ? `<span onclick="deleteMessage('${messageId}')" style="cursor:pointer; opacity:0.6; margin-right:5px;">✕</span>` : ''}
                <span>${msg}</span>
                <small style="display: block; font-size: 0.7em; opacity: 0.8;">${time}</small>
            </div>
        `;
        chatBox.appendChild(div);
        chatBox.scrollTop = chatBox.scrollHeight;
    }
});