const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTimestampCambodia() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Phnom_Penh',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

/**
 * Validate contact payload and push a formatted HTML notification straight into Telegram Bot chat.
 * Shared by Vercel Serverless Function (`api/telegram.js`) and local Vite dev middleware (`vite.config.js`).
 */
export async function sendTelegramNotification(payload, env = process.env) {
  const honeypot = typeof payload?.website === 'string' ? payload.website.trim() : '';
  if (honeypot) {
    // Silent success for automated spam bots filling hidden fields
    return { status: 200, body: { ok: true, filtered: true } };
  }

  const name = typeof payload?.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload?.email === 'string' ? payload.email.trim() : '';
  const subject =
    typeof payload?.subject === 'string' && payload.subject.trim()
      ? payload.subject.trim()
      : 'Portfolio Inquiry';
  const message = typeof payload?.message === 'string' ? payload.message.trim() : '';

  if (!name || !email || !message) {
    return {
      status: 400,
      body: { ok: false, code: 'VALIDATION_ERROR', error: 'Name, email, and message are required.' },
    };
  }
  if (!EMAIL_REGEX.test(email) || name.length > 120 || email.length > 160 || subject.length > 180 || message.length > 3500) {
    return {
      status: 400,
      body: { ok: false, code: 'VALIDATION_ERROR', error: 'Invalid input format or length.' },
    };
  }

  const botToken = (env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (env.TELEGRAM_CHAT_ID || '').trim();

  if (!botToken || !chatId) {
    return {
      status: 503,
      body: {
        ok: false,
        code: 'NOT_CONFIGURED',
        error: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured yet.',
      },
    };
  }

  const formattedHtml = [
    '<b>🚀 New Portfolio Inquiry — DY VUTHY</b>',
    '',
    `<b>👤 Name:</b> ${escapeHtml(name)}`,
    `<b>📧 Email:</b> ${escapeHtml(email)}`,
    `<b>📌 Subject:</b> ${escapeHtml(subject)}`,
    '',
    '<b>💬 Message:</b>',
    escapeHtml(message),
    '',
    `<i>🕒 ${escapeHtml(formatTimestampCambodia())} (ICT) · Portfolio Auto-Bot</i>`,
  ].join('\n');

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: formattedHtml,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    const tgData = await tgRes.json().catch(() => ({}));
    if (!tgRes.ok || !tgData.ok) {
      return {
        status: 502,
        body: {
          ok: false,
          code: 'TELEGRAM_API_ERROR',
          error: tgData.description || 'Telegram Bot API rejected the message.',
        },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        messageId: tgData.result?.message_id ?? null,
      },
    };
  } catch {
    return {
      status: 502,
      body: {
        ok: false,
        code: 'NETWORK_ERROR',
        error: 'Unable to reach Telegram Bot API.',
      },
    };
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, code: 'METHOD_NOT_ALLOWED', error: 'Use POST.' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ ok: false, code: 'BAD_JSON', error: 'Invalid JSON body.' });
      return;
    }
  }

  const result = await sendTelegramNotification(body, process.env);
  res.status(result.status).json(result.body);
}
