const express = require('express');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');
const pino = require('pino');

const config = {
  brandName: process.env.BRAND_NAME || 'شبكة المستقبل للإنترنت',
  adminPhone: process.env.ADMIN_PHONE || '0935120714',
  botPhone: process.env.BOT_PHONE || '963935120714',
  supportGroupId: process.env.SUPPORT_GROUP_ID || '',
  coverageAreas: ['تل كردي', 'تل صوان', 'ريف دمشق']
};

const app = express();
const PORT = process.env.PORT || 10000;

app.get('/', (req, res) => {
  res.status(200).send('WhatsApp Bot (Baileys) is running 24/7!');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`HTTP Server listening on port ${PORT}`);
});

const pendingFaultReports = new Map();

async function getSubscriberInfo(username) {
  return {
    found: false,
    username,
    status: 'غير مرتبط بعد',
    plan: 'غير محدد'
  };
}

async function forwardFaultToSupportGroup(sock, reportData) {
  if (!config.supportGroupId) {
    console.log('تنبيه: لم يتم ضبط SUPPORT_GROUP_ID بعد. البلاغ:', reportData);
    return false;
  }

  const summary =
    `🚨 *بلاغ عطل فني جديد*\n` +
    `• *الجهة/المنطقة:* ${reportData.area || 'غير محددة'}\n` +
    `• *اسم المستخدم / المشترك:* ${reportData.username || 'غير محدد'}\n` +
    `• *وصف العطل:* ${reportData.details}\n` +
    `• *رقم المرسل:* ${reportData.senderNumber}\n` +
    `• *المرجع الإداري:* ${config.adminPhone}`;

  await sock.sendMessage(config.supportGroupId, { text: summary });
  return true;
}

function getMainMenuText() {
  return (
    `مرحباً بك في *${config.brandName}* 👋\n\n` +
    `اختر رقم الخدمة المطلوبة بالرد على هذه الرسالة:\n` +
    `1️⃣ *الاستعلام عن اشتراك* (مثال: اكتب *اشتراك اسم_المستخدم*)\n` +
    `2️⃣ *التغطية في تل كردي وتل صوان وريف دمشق*\n` +
    `3️⃣ *الإبلاغ عن عطل أو انقطاع خدمة*\n` +
    `4️⃣ *التواصل مع الإدارة*\n\n` +
    `📞 رقم الإدارة المباشر: *${config.adminPhone}*`
  );
}

let pairingRequested = false;

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: ['Ubuntu', 'Chrome', '20.0.04']
  });

  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered && !pairingRequested) {
    pairingRequested = true;
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(config.botPhone);
        console.log('====================================');
        console.log(`🔑 رمز الربط الخاص بك (Pairing Code): ${code}`);
        console.log('====================================');
      } catch (err) {
        console.error('فشل طلب رمز الربط:', err.message);
        pairingRequested = false;
      }
    }, 3000);
  }

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.log('انقطع الاتصال، إعادة المحاولة:', shouldReconnect);
      if (shouldReconnect) {
        pairingRequested = false;
        setTimeout(startBot, 3000);
      }
    } else if (connection === 'open') {
      console.log('✅ البوت متصل وجاهز للعمل على الجهاز بنجاح!');
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const senderId = msg.key.remoteJid;
      if (!senderId || senderId === 'status@broadcast') continue;

      if (senderId.endsWith('@g.us')) {
        console.log(`معرّف المجموعة (SUPPORT_GROUP_ID): ${senderId}`);
        continue;
      }

      const rawText = (
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        ''
      ).trim();

      if (!rawText) continue;

      const text = rawText.toLowerCase();
      const senderNumber = senderId.replace(/@s\.whatsapp\.net$/g, '');

      const reply = async (replyText) => {
        await sock.sendMessage(senderId, { text: replyText }, { quoted: msg });
      };

      if (pendingFaultReports.has(senderId)) {
        const draft = pendingFaultReports.get(senderId);
        pendingFaultReports.delete(senderId);

        const reportData = {
          ...draft,
          details: rawText,
          senderNumber
        };

        const sentToGroup = await forwardFaultToSupportGroup(sock, reportData);

        await reply(
          `تم استلام بلاغ العطل وتسجيله بنجاح ✅\n` +
          (sentToGroup
            ? `تم تحويل البلاغ مباشرة إلى فريق الدعم التقني للمتابعة.\n`
            : `تم حفظ تفاصيل البلاغ، وللمتابعة الفورية يرجى التواصل مع الإدارة على: *${config.adminPhone}*\n`) +
          `📞 للتواصل المباشر مع الإدارة: *${config.adminPhone}*`
        );
        continue;
      }

      if (text.startsWith('اشتراك') || text.startsWith('1 ')) {
        const username = rawText.replace(/^(اشتراك|1)\s*/i, '').trim();

        if (!username) {
          await reply(
            `يرجى كتابة اسم المستخدم بعد كلمة *اشتراك*، مثال:\n` +
            `*اشتراك user101*\n` +
            `أو تواصل مع الإدارة مباشرة على: *${config.adminPhone}*`
          );
          continue;
        }

        const info = await getSubscriberInfo(username);
        if (!info.found) {
          await reply(
            `🔍 *استعلام عن حساب:* *${info.username}*\n` +
            `الربط المباشر مع نظام الاشتراكات قيد التفعيل حالياً.\n` +
            `للاستعلام الفوري أو المساعدة، يرجى التواصل مع الإدارة على الرقم: *${config.adminPhone}*`
          );
        }
        continue;
      }

      if (
        rawText === '2' ||
        text.includes('تغطية') ||
        text.includes('تل كردي') ||
        text.includes('تل صوان')
      ) {
        await reply(
          `📡 *التغطية والخدمات (تل كردي، تل صوان، وريف دمشق)*\n` +
          `أرسل اسم الحي أو المنطقة أو العنوان بدقة للتحقق من إمكانية الربط والتغطية، أو تواصل مع الإدارة مباشرة عبر الرقم: *${config.adminPhone}*`
        );
        continue;
      }

      if (
        rawText === '3' ||
        text.includes('عطل') ||
        text.includes('فصل') ||
        text.includes('انقطاع') ||
        text.includes('مشكلة')
      ) {
        const detectedArea =
          config.coverageAreas.find((area) => rawText.includes(area)) || 'ريف دمشق';

        pendingFaultReports.set(senderId, {
          area: detectedArea,
          username: 'يُحدّد من الوصف أو الإدارة'
        });

        await reply(
          `🛠️ *تسجيل بلاغ عطل فني*\n` +
          `يرجى كتابة *اسم مستخدم الاشتراك + المنطقة + وصف المشكلة* في رسالة واحدة الآن ليتم تحويلها مباشرة إلى فريق الدعم التقني:\n` +
          `مثال: *user101 - تل كردي - انقطاع نت ولمبات الراوتر شغالة*\n\n` +
          `📞 أو تواصل مع الإدارة مباشرة: *${config.adminPhone}*`
        );
        continue;
      }

      if (rawText === '4' || text.includes('ادارة') || text.includes('إدارة') || text.includes('موظف')) {
        await reply(
          `📞 *التواصل مع الإدارة*\n` +
          `يمكنك التواصل مباشرة مع الإدارة على الرقم: *${config.adminPhone}*`
        );
        continue;
      }

      await reply(getMainMenuText());
    }
  });
}

startBot();
