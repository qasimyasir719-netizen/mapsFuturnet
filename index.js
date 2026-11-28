const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

// ==========================================
// 1. إعدادات الشبكة والإدارة (قابلة للتعديل)
// ==========================================
const CONFIG = {
    networkName: 'شبكة ريف دمشق',
    adminPhone: '963931736096@c.us', // تم تحويل 0931736096 إلى الصيغة الدولية لواتساب سوريا
    adminDisplayNumber: '0931736096',
    coverageAreas: [
        'تل كردي',
        'تل صوان',
        'مفرق حفير',
        'حوش الخياط',
        'حوش الفارة',
        'مزارع الريحان',
        'منطقة كوم الحجر'
    ],
    // يمكنك وضع اسم المنطقة هنا عند وجود عطل عام أو صيانة طارئة، أو تركها فارغة ''
    emergencyArea: ''
};

// تخزين حالة كل مستخدم أثناء المحادثة
const userSessions = new Map();

// تهيئة عميل واتساب مع دعم مسار المتصفح السحابي (Koyeb / Docker)
const puppeteerConfig = {
    headless: true,
    args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
    ]
};

if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    puppeteerConfig.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
}

const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'network-support-bot' }),
    puppeteer: puppeteerConfig
});

// عرض رمز QR في الطرفية لربط رقم الواتساب
client.on('qr', (qr) => {
    console.log('امسح رمز QR التالي بواسطة تطبيق واتساب على الهاتف المخصص للبوت:');
    qrcode.generate(qr, { small: true });
});

// تأكيد جاهزية البوت
client.on('ready', () => {
    console.log(`✅ بوت ${CONFIG.networkName} جاهز ويعمل الآن!`);
});

// ==========================================
// 2. نصوص القوائم والرسائل الجاهزة
// ==========================================
function getMainMenuText() {
    return (
        `أهلاً بك في *${CONFIG.networkName}* 🌐\n` +
        `كيف يمكننا مساعدتك اليوم؟ اختر رقم الخدمة:\n\n` +
        `*1* — 🛠️ دعم فني (انقطاع، بطء، مشكلة اتصال)\n` +
        `*2* — 📡 طلب اشتراك جديد أو الاستفسار عن التغطية\n` +
        `*3* — 📋 الاستعلام عن الاشتراك أو التجديد\n` +
        `*4* — 📞 التواصل المباشر مع الإدارة (${CONFIG.adminDisplayNumber})\n\n` +
        `_أرسل رقم الخيار المطلوب._`
    );
}

function getTechSupportMenuText() {
    return (
        `🛠️ *قسم الدعم الفني*\n` +
        `اختر نوع المشكلة التي تواجهك:\n\n` +
        `*11* — الإنترنت مقطوع نهائياً\n` +
        `*12* — الإنترنت بطيء أو يقطع باستمرار\n` +
        `*13* — مشكلة في كلمة السر أو إعدادات الراوتر\n` +
        `*0* — العودة للقائمة الرئيسية`
    );
}

function getAreasFormatted() {
    return CONFIG.coverageAreas.map((area, index) => `${index + 1}. ${area}`).join('\n');
}

// ==========================================
// 3. معالجة الرسائل الواردة
// ==========================================
client.on('message', async (msg) => {
    try {
        if (msg.from.endsWith('@g.us') || msg.isStatus || !msg.body) return;

        const chatId = msg.from;
        const text = msg.body.trim();
        const senderNumber = chatId.replace('@c.us', '');

        if (CONFIG.emergencyArea && text !== '0') {
            const currentSession = userSessions.get(chatId);
            if (!currentSession || currentSession.step === 'MAIN_MENU') {
                await msg.reply(
                    `⚠️ *تنويه صيانة / عطل طارئ*\n` +
                    `يوجد حالياً متابعة فنية في منطقة *${CONFIG.emergencyArea}*. إذا كانت مشكلتك مرتبطة بها ففريقنا يعمل على معالجتها بأسرع وقت.`
                );
            }
        }

        let session = userSessions.get(chatId);
        if (!session) {
            session = { step: 'MAIN_MENU', data: {} };
            userSessions.set(chatId, session);
            await msg.reply(getMainMenuText());
            return;
        }

        if (['0', 'قائمة', 'رئيسية', 'القائمة الرئيسية'].includes(text)) {
            userSessions.set(chatId, { step: 'MAIN_MENU', data: {} });
            await msg.reply(getMainMenuText());
            return;
        }

        if (session.step === 'MAIN_MENU') {
            switch (text) {
                case '1':
                    session.step = 'TECH_MENU';
                    await msg.reply(getTechSupportMenuText());
                    break;

                case '2':
                    await msg.reply(
                        `📡 *مناطق التغطية المتاحة حالياً:*\n` +
                        `${getAreasFormatted()}\n\n` +
                        `لتقديم طلب اشتراك جديد، يرجى إرسال *الاسم الكامل* و*المنطقة*:`
                    );
                    session.step = 'SUB_NEW_INFO';
                    break;

                case '3':
                    await msg.reply(
                        `📋 *الاستعلام عن الاشتراك أو التجديد*\n` +
                        `يرجى إرسال *اسم المستخدم (Username)* أو *الاسم الثلاثي* وسنقوم بمراجعة حالة اشتراكك وإبلاغك أو تحويلك للإدارة (${CONFIG.adminDisplayNumber}).\n\n` +
                        `أرسل *0* للعودة للقائمة الرئيسية.`
                    );
                    session.step = 'CHECK_SUB_INFO';
                    break;

                case '4':
                    await msg.reply(
                        `📞 *التواصل المباشر مع الإدارة*\n` +
                        `يمكنك الاتصال أو مراسلة الإدارة مباشرة على الرقم:\n` +
                        `*${CONFIG.adminDisplayNumber}*\n\n` +
                        `أرسل *0* للعودة للقائمة الرئيسية.`
                    );
                    break;

                default:
                    await msg.reply(
                        `يرجى اختيار رقم صحيح من القائمة:\n\n` +
                        getMainMenuText()
                    );
                    break;
            }
            return;
        }

        if (session.step === 'TECH_MENU') {
            if (text === '11') {
                session.data.issueType = 'الإنترنت مقطوع نهائياً';
                await msg.reply(
                    `🔌 *خطوات سريعة لفحص الانقطاع:*\n` +
                    `1. تأكد أن الراوتر موصول بالكهرباء ويعمل.\n` +
                    `2. راقب لمبة (WAN / Internet) أو إشارة الاستقبال.\n` +
                    `3. أعد تشغيل الراوتر لمدة 30 ثانية.\n\n` +
                    `إذا لم تعد الخدمة، لنفتح لك تذكرة صيانة:\n` +
                    `يرجى إرسال *الاسم الكامل* أو *اسم المستخدم*:`
                );
                session.step = 'TICKET_NAME';
            } else if (text === '12') {
                session.data.issueType = 'الإنترنت بطيء أو يقطع باستمرار';
                await msg.reply(
                    `🐢 *فحص بطء أو تقطع الإنترنت:*\n` +
                    `جرّب إعادة تشغيل الراوتر وفصل الأجهزة غير الضرورية مؤقتاً.\n\n` +
                    `لفتح تذكرة فحص إشارة، يرجى إرسال *الاسم الكامل* أو *اسم المستخدم*:`
                );
                session.step = 'TICKET_NAME';
            } else if (text === '13') {
                session.data.issueType = 'مشكلة في كلمة السر أو إعدادات الراوتر';
                await msg.reply(
                    `🔑 *مشكلة كلمة السر أو الراوتر:*\n` +
                    `يرجى إرسال *الاسم الكامل* أو *اسم المستخدم*، وسيتابع معك الدعم الفني:`
                );
                session.step = 'TICKET_NAME';
            } else {
                await msg.reply(`خيار غير معروف.\n\n` + getTechSupportMenuText());
            }
            return;
        }

        if (session.step === 'TICKET_NAME') {
            session.data.subscriberName = text;
            session.step = 'TICKET_AREA';
            await msg.reply(
                `شكراً لك. الآن يرجى كتابة *المنطقة والعنوان الدقيق*\n` +
                `(مثال: تل كردي - قرب المسجد، أو حوش الفارة، أو مفرق حفير...):`
            );
            return;
        }

        if (session.step === 'TICKET_AREA') {
            session.data.area = text;
            session.step = 'TICKET_DETAILS';
            await msg.reply(
                `ممتاز. أخيراً، اكتب *وصفاً مختصراً للمشكلة* (أو أرسل صورة للراوتر / لمبات الإشارة إذا أمكن):`
            );
            return;
        }

        if (session.step === 'TICKET_DETAILS') {
            let detailsText = text;
            if (msg.hasMedia) {
                detailsText = text ? `${text} [مرفق صورة من المشترك]` : '[مرفق صورة من المشترك]';
            }
            session.data.details = detailsText;

            const adminTicketMessage =
                `🛠️ *تذكرة دعم فني جديدة*\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `👤 *المشترك:* ${session.data.subscriberName}\n` +
                `📱 *رقم الواتساب:* ${senderNumber}\n` +
                `📍 *المنطقة والعنوان:* ${session.data.area}\n` +
                `⚠️ *نوع العطل:* ${session.data.issueType}\n` +
                `📝 *التفاصيل:* ${session.data.details}\n` +
                `━━━━━━━━━━━━━━━━━━━━`;

            await client.sendMessage(CONFIG.adminPhone, adminTicketMessage);

            await msg.reply(
                `✅ *تم تسجيل تذكرة الدعم الفني بنجاح!*\n` +
                `تم إرسال بياناتك إلى فريق الصيانة والإدارة، وسيتم التواصل معك في أقرب وقت.\n\n` +
                `أرسل *0* للعودة للقائمة الرئيسية.`
            );

            userSessions.set(chatId, { step: 'MAIN_MENU', data: {} });
            return;
        }

        if (session.step === 'SUB_NEW_INFO') {
            const adminSubMessage =
                `📡 *طلب اشتراك جديد*\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `📱 *رقم الواتساب:* ${senderNumber}\n` +
                `📝 *البيانات المرسلة:* ${text}\n` +
                `━━━━━━━━━━━━━━━━━━━━`;

            await client.sendMessage(CONFIG.adminPhone, adminSubMessage);

            await msg.reply(
                `✅ *تم استلام طلب اشتراكك بنجاح!*\n` +
                `سيقوم فريق الإدارة بالتواصل معك على هذا الرقم أو عبر الرقم *${CONFIG.adminDisplayNumber}* لتأكيد التغطية والباقات.`
            );

            userSessions.set(chatId, { step: 'MAIN_MENU', data: {} });
            return;
        }

        if (session.step === 'CHECK_SUB_INFO') {
            const adminCheckMessage =
                `📋 *طلب استعلام عن اشتراك / تجديد*\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `📱 *رقم الواتساب:* ${senderNumber}\n` +
                `🔎 *بيانات الاستعلام:* ${text}\n` +
                `━━━━━━━━━━━━━━━━━━━━`;

            await client.sendMessage(CONFIG.adminPhone, adminCheckMessage);

            await msg.reply(
                `📩 تم إرسال طلب الاستعلام إلى الإدارة.\n` +
                `سنوافيك بتفاصيل الاشتراك قريباً، أو يمكنك التواصل مباشرة على *${CONFIG.adminDisplayNumber}*.`
            );

            userSessions.set(chatId, { step: 'MAIN_MENU', data: {} });
            return;
        }

    } catch (err) {
        console.error('حدث خطأ أثناء معالجة الرسالة:', err);
    }
});

client.initialize();
