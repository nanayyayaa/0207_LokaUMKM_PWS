const express = require('express');
const router = express.Router();

router.get('/chatbot', (req, res) => {
  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Chatbot Asisten LokaUMKM</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: #f8fafc;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 16px;
    }
    .chat-container {
      width: 100%;
      max-width: 760px;
      height: 88vh;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    }
    .chat-header {
      background: #1e293b;
      padding: 16px 20px;
      border-bottom: 1px solid #334155;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .avatar {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: linear-gradient(135deg, #10b981, #059669);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 18px;
      color: #fff;
    }
    .brand h1 { font-size: 16px; font-weight: 600; }
    .status {
      font-size: 12px;
      color: #34d399;
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 2px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #34d399;
      display: inline-block;
    }
    .docs-link {
      font-size: 12px;
      color: #cbd5e1;
      text-decoration: none;
      background: #334155;
      padding: 8px 12px;
      border-radius: 8px;
      transition: background 0.2s;
    }
    .docs-link:hover { background: #475569; color: #fff; }
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .msg {
      max-width: 82%;
      padding: 12px 15px;
      border-radius: 14px;
      font-size: 14px;
      line-height: 1.55;
      white-space: pre-line;
      word-wrap: break-word;
    }
    .msg.bot {
      align-self: flex-start;
      background: #1e293b;
      border: 1px solid #334155;
      border-bottom-left-radius: 4px;
    }
    .msg.user {
      align-self: flex-end;
      background: #059669;
      color: #fff;
      border-bottom-right-radius: 4px;
    }
    .product-list {
      margin-top: 10px;
      display: grid;
      gap: 8px;
    }
    .product-card {
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 10px;
      padding: 10px 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
    }
    .product-name { font-weight: 600; font-size: 13px; color: #f8fafc; }
    .product-meta { font-size: 12px; color: #94a3b8; margin-top: 2px; }
    .product-price { font-weight: 700; font-size: 13px; color: #34d399; white-space: nowrap; }
    .suggestions {
      padding: 10px 20px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      border-top: 1px solid #1e293b;
      background: #0f172a;
    }
    .chip {
      background: #1e293b;
      color: #e2e8f0;
      border: 1px solid #334155;
      border-radius: 999px;
      padding: 6px 12px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .chip:hover { background: #059669; border-color: #059669; color: #fff; }
    .chat-input {
      padding: 14px 20px;
      background: #1e293b;
      border-top: 1px solid #334155;
      display: flex;
      gap: 10px;
    }
    .chat-input input {
      flex: 1;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 10px;
      padding: 12px 14px;
      color: #f8fafc;
      font-size: 14px;
      outline: none;
    }
    .chat-input input:focus { border-color: #10b981; }
    .chat-input button {
      background: #10b981;
      color: #fff;
      border: none;
      border-radius: 10px;
      padding: 0 20px;
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .chat-input button:hover { background: #059669; }
    .chat-input button:disabled { opacity: 0.6; cursor: not-allowed; }
  </style>
</head>
<body>
  <div class="chat-container">
    <div class="chat-header">
      <div class="brand">
        <div class="avatar">LU</div>
        <div>
          <h1>Asisten LokaUMKM</h1>
          <div class="status"><span class="dot"></span> Online • Terhubung Database Live</div>
        </div>
      </div>
      <a class="docs-link" href="/api-docs" target="_blank">Swagger API Docs</a>
    </div>

    <div class="chat-messages" id="messages">
      <div class="msg bot">Halo! Saya Asisten Virtual LokaUMKM. Silakan tanyakan daftar produk, kategori, harga, stok, atau cara pemesanan.</div>
    </div>

    <div class="suggestions" id="suggestions">
      <button class="chip" onclick="sendQuick('Lihat semua produk')">Lihat semua produk</button>
      <button class="chip" onclick="sendQuick('Daftar kategori')">Daftar kategori</button>
      <button class="chip" onclick="sendQuick('Produk termurah')">Produk termurah</button>
      <button class="chip" onclick="sendQuick('Cek stok produk')">Cek stok produk</button>
      <button class="chip" onclick="sendQuick('Cara pesan')">Cara pesan</button>
    </div>

    <form class="chat-input" id="chatForm">
      <input type="text" id="messageInput" placeholder="Ketik pesan... (contoh: harga keripik pisang)" autocomplete="off" required />
      <button type="submit" id="sendBtn">Kirim</button>
    </form>
  </div>

  <script>
    const messagesEl = document.getElementById('messages');
    const suggestionsEl = document.getElementById('suggestions');
    const chatForm = document.getElementById('chatForm');
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');

    function appendMessage(text, sender, items = []) {
      const div = document.createElement('div');
      div.className = 'msg ' + sender;
      div.textContent = text;

      if (items && items.length > 0) {
        const list = document.createElement('div');
        list.className = 'product-list';
        items.forEach((item) => {
          const card = document.createElement('div');
          card.className = 'product-card';
          card.innerHTML =
            '<div>' +
              '<div class="product-name">' + item.name + '</div>' +
              '<div class="product-meta">Kategori: ' + item.category + ' • Stok: ' + item.stock + '</div>' +
            '</div>' +
            '<div class="product-price">' + item.price_formatted + '</div>';
          list.appendChild(card);
        });
        div.appendChild(list);
      }

      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return div;
    }

    function updateSuggestions(list) {
      if (!list || list.length === 0) return;
      suggestionsEl.innerHTML = '';
      list.forEach((text) => {
        const btn = document.createElement('button');
        btn.className = 'chip';
        btn.type = 'button';
        btn.textContent = text;
        btn.onclick = () => sendQuick(text);
        suggestionsEl.appendChild(btn);
      });
    }

    async function sendMessage(text) {
      appendMessage(text, 'user');
      messageInput.value = '';
      sendBtn.disabled = true;

      const loadingEl = appendMessage('Sedang mengecek data...', 'bot');

      try {
        const res = await fetch('/api/chatbot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text }),
        });
        const result = await res.json();
        loadingEl.remove();

        if (result.status === 'success' && result.data) {
          appendMessage(result.data.reply, 'bot', result.data.items || []);
          updateSuggestions(result.data.suggestions || []);
        } else {
          appendMessage(result.message || 'Gagal memproses pesan.', 'bot');
        }
      } catch (err) {
        loadingEl.remove();
        appendMessage('Gagal terhubung ke server LokaUMKM.', 'bot');
      } finally {
        sendBtn.disabled = false;
        messageInput.focus();
      }
    }

    function sendQuick(text) {
      sendMessage(text);
    }

    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = messageInput.value.trim();
      if (text) sendMessage(text);
    });
  </script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(html);
});

module.exports = router;