const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const config = {
  brandName: process.env.BRAND_NAME || 'شبكة المستقبل للإنترنت',
  adminPhone: process.env.ADMIN_PHONE || '0935120714',
  botPhone: process.env.BOT_PHONE || '963935120714',
  supportGroupId: process.env.SUPPORT_GROUP_ID || '',
  coverageAreas: ['تل كردي', 'تل صوان', 'ريف دمشق']
};

const app = express();
const PORT = process.env.PORT || 8000;

app.get('/', (req, res) => {
  res.status(200).send('WhatsApp Bot is running 24/7!');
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

async function forwardFaultToSupportGroup(client, reportData) {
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

  await client.sendMessage(config.supportGroupId, summary);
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

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--single-process',
      '--disable-gpu'
    ]
  }
});

let pairingCodeRequested = false;

client.on('qr', async (qr) => {
  if (config.botPhone) {
    if (!pairingCodeRequested) {
      pairingCodeRequested = true;
      try {
        const cleanPhone = config.botPhone.replace(/[^0-9]/g, '');
        const code = await client.requestPairingCode(cleanPhone);
        console.log('====================================');
        console.log(`🔑 رمز الربط الخاص بك (Pairing Code): ${code}`);
        console.log('====================================');
      } catch (err) {
        console.error('تعذر طلب رمز الربط الرقمي، يتم عرض QR بدلاً منه:', err.message);
        qrcode.generate(qr, { small: true });
      }
    }
  } else {
    console.log('امسح رمز QR التالي من واتساب (الأجهزة المرتبطة ← ربط جهاز):');
    qrcode.generate(qr, { small: true });
  }
});

client.on('ready', () => {
  console.log('✅ البوت متصل وجاهز للعمل على الجهاز!');
});

client.on('message', async (msg) => {
  const senderId = msg.from;

  if (senderId.endsWith('@g.us')) {
    console.log(`معرّف المجموعة (SUPPORT_GROUP_ID): ${senderId}`);
    return;
  }

  const rawText = (msg.body || '').trim();
  const text = rawText.toLowerCase();
  if (!rawText) return;

  const senderNumber = senderId.replace(/@c\.us$/g, '');

  if (pendingFaultReports.has(senderId)) {
    const draft = pendingFaultReports.get(senderId);
    pendingFaultReports.delete(senderId);

    const reportData = {
      ...draft,
      details: rawText,
      senderNumber
    };

    const sentToGroup = await forwardFaultToSupportGroup(client, reportData);

    await msg.reply(
      `تم استلام بلاغ العطل وتسجيله بنجاح ✅\n` +
      (sentToGroup
        ? `تم تحويل البلاغ مباشرة إلى فريق الدعم التقني للمتابعة.\n`
        : `تم حفظ تفاصيل البلاغ، وللمتابعة الفورية يرجى التواصل مع الإدارة على: *${config.adminPhone}*\n`) +
      `📞 للتواصل المباشر مع الإدارة: *${config.adminPhone}*`
    );
    return;
  }

  if (text.startsWith('اشتراك') || text.startsWith('1 ')) {
    const username = rawText.replace(/^(اشتراك|1)\s*/i, '').trim();

    if (!username) {
      await msg.reply(
        `يرجى كتابة اسم المستخدم بعد كلمة *اشتراك*، مثال:\n` +
        `*اشتراك user101*\n` +
        `أو تواصل مع الإدارة مباشرة على: *${config.adminPhone}*`
      );
      return;
    }

    const info = await getSubscriberInfo(username);
    if (!info.found) {
      await msg.reply(
        `🔍 *استعلام عن حساب:* *${info.username}*\n` +
        `الربط المباشر مع نظام الاشتراكات قيد التفعيل حالياً.\n` +
        `للاستعلام الفوري أو المساعدة، يرجى التواصل مع الإدارة على الرقم: *${config.adminPhone}*`
      );
    }
    return;
  }

  if (
    rawText === '2' ||
    text.includes('تغطية') ||
    text.includes('تل كردي') ||
    text.includes('تل صوان')
  ) {
    await msg.reply(
      `📡 *التغطية والخدمات (تل كردي، تل صوان، وريف دمشق)*\n` +
      `أرسل اسم الحي أو المنطقة أو العنوان بدقة للتحقق من إمكانية الربط والتغطية، أو تواصل مع الإدارة مباشرة عبر الرقم: *${config.adminPhone}*`
    );
    return;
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

    await msg.reply(
      `🛠️ *تسجيل بلاغ عطل فني*\n` +
      `يرجى كتابة *اسم مستخدم الاشتراك + المنطقة + وصف المشكلة* في رسالة واحدة الآن ليتم تحويلها مباشرة إلى فريق الدعم التقني:\n` +
      `مثال: *user101 - تل كردي - انقطاع نت ولمبات الراوتر شغالة*\n\n` +
      `📞 أو تواصل مع الإدارة مباشرة: *${config.adminPhone}*`
    );
    return;
  }

  if (rawText === '4' || text.includes('ادارة') || text.includes('إدارة') || text.includes('موظف')) {
    await msg.reply(
      `📞 *التواصل مع الإدارة*\n` +
      `يمكنك التواصل مباشرة مع الإدارة على الرقم: *${config.adminPhone}*`
    );
    return;
  }

  await msg.reply(getMainMenuText());
});

client.initialize();
