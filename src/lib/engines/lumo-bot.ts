import { db } from '../db/schema';
import { generateId, resolveContact, createLeadFromSubmission } from '../db/repositories';

export interface BotResponse {
  text: string;
  buttons?: Array<{ text: string; command: string }>;
  state?: string;
}

export const LUMO_COMMANDS = [
  { command: '/start', label: 'Boshlash' },
  { command: '/services', label: 'Xizmatlar' },
  { command: '/products', label: 'Mahsulotlar' },
  { command: '/inquiry', label: 'So\'rov' },
  { command: '/contact', label: 'Aloqa' },
  { command: '/status', label: 'Holat' },
  { command: '/language', label: 'Til' },
  { command: '/privacy', label: 'Maxfiylik' },
  { command: '/help', label: 'Yordam' },
  { command: '/cancel', label: 'Bekor qilish' },
];

export async function processMessage(
  sessionId: string,
  workspaceId: string,
  text: string,
  session: any
): Promise<BotResponse[]> {
  const responses: BotResponse[] = [];
  const trimmed = text.trim().toLowerCase();

  // Save incoming message
  await db.botMessages.add({
    id: generateId('bmsg'),
    sessionId,
    direction: 'in',
    content: text,
    timestamp: Date.now(),
  });

  if (trimmed === '/start' || session.state === 'welcome') {
    responses.push({
      text: 'Salom! Men Lumo — LeadBot assistentiman. Sizga qanday yordam bera olaman?',
      buttons: [
        { text: '📋 Xizmatlar', command: '/services' },
        { text: '📦 Mahsulotlar', command: '/products' },
        { text: '✉️ So\'rov qoldirish', command: '/inquiry' },
        { text: '📞 Aloqa', command: '/contact' },
      ],
      state: 'main_menu',
    });
  } else if (trimmed === '/services') {
    responses.push({
      text: 'Bizning xizmatlarimiz:\n\n1. Konsultatsiya\n2. Marketing strategiyasi\n3. Lead generatsiya\n\nQaysi biri qiziqtiradi?',
      buttons: [
        { text: 'Konsultatsiya', command: 'service:Konsultatsiya' },
        { text: 'Marketing strategiyasi', command: 'service:Marketing' },
        { text: 'Lead generatsiya', command: 'service:Leads' },
      ],
      state: 'service_selected',
    });
  } else if (trimmed === '/products') {
    responses.push({
      text: 'Mahsulotlarimiz:\n\n1. LeadBot Pro\n2. LeadBot Agency\n3. Konsultatsiya paketi',
      buttons: [
        { text: 'LeadBot Pro', command: 'product:LeadBot Pro' },
        { text: 'LeadBot Agency', command: 'product:LeadBot Agency' },
        { text: 'Konsultatsiya', command: 'product:Konsultatsiya' },
      ],
      state: 'product_selected',
    });
  } else if (trimmed === '/inquiry' || trimmed.startsWith('service:') || trimmed.startsWith('product:')) {
    const interest = trimmed.replace(/^(service|product):/, '');
    responses.push({
      text: `Ajoyib tanlov! "${interest}" haqida so'rov qoldiryapsiz.\n\nIsmingizni kiriting:`,
      state: 'ask_name',
    });
  } else if (session.state === 'ask_name') {
    await db.botSessions.update(sessionId, { data: { ...session.data, name: text }, state: 'ask_phone' });
    responses.push({
      text: `Rahmat, ${text}! Endi telefon raqamingizni kiriting (ixtiyoriy). Yoki "skip" yozing:`,
      state: 'ask_phone',
    });
  } else if (session.state === 'ask_phone') {
    const phone = trimmed === 'skip' ? undefined : text;
    await db.botSessions.update(sessionId, { data: { ...session.data, phone }, state: 'ask_consent' });
    responses.push({
      text: 'Marketing xabarlarini olishga rozilik berasizmi?',
      buttons: [
        { text: '✅ Ha', command: 'consent:yes' },
        { text: '❌ Yo\'q', command: 'consent:no' },
      ],
      state: 'ask_consent',
    });
  } else if (trimmed === 'consent:yes' || trimmed === 'consent:no') {
    const consent = trimmed === 'consent:yes';
    const data = session.data;
    // Create lead
    try {
      const pipelines = await db.pipelines.where('workspaceId').equals(workspaceId).toArray();
      const sources = await db.sources.where('workspaceId').equals(workspaceId).toArray();
      const telegramSource = sources.find(s => s.name === 'Telegram');
      const pipeline = pipelines[0];

      if (pipeline) {
        const contact = await resolveContact(workspaceId, {
          name: data.name || 'Telegram User',
          phone: data.phone,
        });
        const lead = await createLeadFromSubmission({
          workspaceId,
          contactId: contact.id,
          displayName: data.name || 'Telegram User',
          phone: data.phone,
          pipelineId: pipeline.id,
          stageId: pipeline.stages[0].id,
          sourceId: telegramSource?.id,
          consentMarketing: consent,
          consentContact: true,
          idempotencyKey: generateId('tg'),
        });

        // Trigger automation
        const { triggerAutomations } = await import('./automation-runtime');
        await triggerAutomations('LeadCaptured', { event: 'LeadCaptured', leadId: lead.id });
      }

      responses.push({
        text: `Rahmat! So'rovingiz qabul qilindi. Tez orada bog'lanamiz.\n\n📋 Lead yaratildi.\n\nBuyruqlar: /start`,
        state: 'main_menu',
      });
      await db.botSessions.update(sessionId, { data: {}, state: 'main_menu' });
    } catch (e: any) {
      responses.push({ text: 'Xatolik: ' + e.message, state: 'main_menu' });
    }
  } else if (trimmed === '/contact') {
    responses.push({
      text: '📞 Bog\'lanish:\n\nTelefon: +998 XX XXX XX XX\nEmail: info@leadbot.uz\nTelegram: @leadbot',
      state: 'main_menu',
    });
  } else if (trimmed === '/status') {
    responses.push({
      text: '✅ Bot faol\n🔒 Local simulyatsiya\n📊 Sessiya faol',
      state: 'main_menu',
    });
  } else if (trimmed === '/help') {
    responses.push({
      text: 'Buyruqlar:\n' + LUMO_COMMANDS.map(c => `${c.command} — ${c.label}`).join('\n'),
      state: 'main_menu',
    });
  } else if (trimmed === '/cancel') {
    await db.botSessions.update(sessionId, { data: {}, state: 'main_menu' });
    responses.push({
      text: 'Bekor qilindi. /start bilan qayta boshlang.',
      state: 'main_menu',
    });
  } else {
    responses.push({
      text: 'Tushunmadim. Buyruqlarni ko\'rish uchun /help yozing.',
      state: session.state || 'main_menu',
    });
  }

  // Save outgoing messages
  for (const r of responses) {
    await db.botMessages.add({
      id: generateId('bmsg'),
      sessionId,
      direction: 'out',
      content: r.text,
      timestamp: Date.now(),
      metadata: { buttons: r.buttons },
    });
  }

  return responses;
}
