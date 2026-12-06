import fs from 'node:fs';
import path from 'node:path';

function loadLocalEnv() {
  const merged = { ...process.env };
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
      if (key) merged[key] = val;
    }
  }
  return merged;
}

const env = loadLocalEnv();
const token = (env.TELEGRAM_BOT_TOKEN || '').trim();
const configuredChatId = (env.TELEGRAM_CHAT_ID || '').trim();
const sendTest = process.argv.includes('--test');

if (!token) {
  console.error('Missing TELEGRAM_BOT_TOKEN in .env.local');
  process.exit(1);
}

const meRes = await fetch(`https://api.telegram.org/bot${token}/getMe`);
const meData = await meRes.json();
if (!meRes.ok || !meData.ok) {
  console.error('Invalid TELEGRAM_BOT_TOKEN:', meData.description || meRes.status);
  process.exit(1);
}
console.log(`Bot verified: @${meData.result.username} (${meData.result.first_name})`);

let chatId = configuredChatId;
if (!chatId) {
  const updRes = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
  const updData = await updRes.json();
  const chats = [];
  for (const item of updData.result || []) {
    const chat = item.message?.chat || item.edited_message?.chat;
    if (chat?.id && !chats.some((c) => String(c.id) === String(chat.id))) {
      chats.push({
        id: chat.id,
        name: [chat.first_name, chat.last_name].filter(Boolean).join(' ') || chat.username || 'Chat',
        username: chat.username || '',
      });
    }
  }
  if (chats.length === 0) {
    console.log('No chats found yet. Open your bot in Telegram and send /start, then re-run.');
    process.exit(0);
  }
  console.log('Detected Chat IDs:', chats);
  chatId = String(chats[chats.length - 1].id);
}

if (sendTest && chatId) {
  const sendRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: '<b>✅ DY VUTHY Portfolio Bot Connected!</b>\nAuto-delivery from your website Contact form is live.',
      parse_mode: 'HTML',
    }),
  });
  const sendData = await sendRes.json();
  if (!sendRes.ok || !sendData.ok) {
    console.error('Test message failed:', sendData.description || sendRes.status);
    process.exit(1);
  }
  console.log(`Test message delivered! message_id=${sendData.result.message_id}, chat_id=${chatId}`);
}
