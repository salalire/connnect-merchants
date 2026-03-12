let currentUser = null;
let currentConversation = null;
let messageInterval = null;

async function init() {
    currentUser = await checkAuth();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    loadConversations();
}

async function loadConversations() {
    try {
        const response = await apiRequest(API_ENDPOINTS.conversations);
        const conversations = await response.json();
        displayConversations(conversations);
    } catch (error) {
        console.error('Failed to load conversations:', error);
    }
}

function displayConversations(conversations) {
    const container = document.getElementById('conversationsList');
    
    if (conversations.length === 0) {
        container.innerHTML = '<p>No conversations yet</p>';
        return;
    }
    
    container.innerHTML = conversations.map(conv => {
        const otherUser = conv.participants_details.find(p => p.id !== currentUser.id);
        return `
            <div class="conversation-item" onclick="loadMessages(${conv.id})">
                <strong>${otherUser.business_name}</strong>
                <p>${otherUser.location}</p>
            </div>
        `;
    }).join('');
}

async function loadMessages(conversationId) {
    currentConversation = conversationId;
    
    if (messageInterval) {
        clearInterval(messageInterval);
    }
    
    try {
        const response = await apiRequest(API_ENDPOINTS.messages(conversationId));
        const messages = await response.json();
        displayMessages(messages);
        
        document.getElementById('messageForm').style.display = 'block';
        
        messageInterval = setInterval(() => loadMessages(conversationId), 5000);
    } catch (error) {
        console.error('Failed to load messages:', error);
    }
}

function displayMessages(messages) {
    const container = document.getElementById('messagesContainer');
    
    if (messages.length === 0) {
        container.innerHTML = '<p>No messages yet. Start the conversation!</p>';
        return;
    }
    
    container.innerHTML = messages.map(msg => {
        const isSent = msg.sender === currentUser.id;
        return `
            <div class="message ${isSent ? 'message-sent' : 'message-received'}">
                <p>${msg.content}</p>
                <small>${new Date(msg.created_at).toLocaleString()}</small>
            </div>
        `;
    }).join('');
    
    container.scrollTop = container.scrollHeight;
}

document.getElementById('sendMessageBtn').addEventListener('click', async () => {
    const input = document.getElementById('messageInput');
    const content = input.value.trim();
    
    if (!content || !currentConversation) return;
    
    try {
        const response = await apiRequest(API_ENDPOINTS.messages(currentConversation), {
            method: 'POST',
            body: JSON.stringify({ content }),
        });
        
        if (response.ok) {
            input.value = '';
            loadMessages(currentConversation);
        }
    } catch (error) {
        console.error('Failed to send message:', error);
    }
});

init();
