import {
  Megaphone, Globe, FileText, QrCode, Send, Package, Filter,
  ShieldCheck, Phone, Calendar, FileSignature, Clock,
  GitBranch, Target, CheckCircle2, XCircle, Flag
} from 'lucide-react';

export interface FunnelNodeTypeConfig {
  type: string;
  label: string;
  description: string;
  icon: any;
  color: string;
  category: 'source' | 'capture' | 'qualify' | 'convert' | 'end';
  defaultConfig: Record<string, any>;
}

export const FUNNEL_NODE_TYPES: FunnelNodeTypeConfig[] = [
  { type: 'traffic_source', label: 'Trafik manbasi', description: 'Tashrifchi kelgan joy', icon: Megaphone, color: '#2563EB', category: 'source', defaultConfig: { sourceName: '' } },
  { type: 'advertisement', label: 'Reklama', description: 'Reklama kampaniyasi', icon: Megaphone, color: '#FF7849', category: 'source', defaultConfig: { campaignName: '', budget: 0 } },
  { type: 'landing_page', label: 'Landing page', description: 'Qo\'nish sahifasi', icon: Globe, color: '#2563EB', category: 'capture', defaultConfig: { pageId: '' } },
  { type: 'lead_capture_form', label: 'Capture forma', description: 'Lead yig\'ish formasi', icon: FileText, color: '#C5F82A', category: 'capture', defaultConfig: { formId: '' } },
  { type: 'qr_entry', label: 'QR kirish', description: 'QR kod orqali kirish', icon: QrCode, color: '#101114', category: 'capture', defaultConfig: { url: '' } },
  { type: 'telegram_entry', label: 'Telegram kirish', description: 'Telegram bot orqali', icon: Send, color: '#0088CC', category: 'capture', defaultConfig: { botId: '' } },
  { type: 'product_interest', label: 'Mahsulot qiziqishi', description: 'Mahsulot tanlash', icon: Package, color: '#C5F82A', category: 'qualify', defaultConfig: { products: [] } },
  { type: 'qualification', label: 'Malakalash', description: 'Lead baholash', icon: Filter, color: '#FF7849', category: 'qualify', defaultConfig: { minScore: 40 } },
  { type: 'consent', label: 'Rozilik', description: 'Marketing roziligi', icon: ShieldCheck, color: '#10B981', category: 'qualify', defaultConfig: { text: '' } },
  { type: 'contact_request', label: 'Aloqa so\'rovi', description: 'Aloqa so\'rash', icon: Phone, color: '#2563EB', category: 'qualify', defaultConfig: {} },
  { type: 'appointment_request', label: 'Uchrashuv', description: 'Uchrashuv so\'rash', icon: Calendar, color: '#FF7849', category: 'convert', defaultConfig: {} },
  { type: 'proposal', label: 'Taklif', description: 'Taklif yuborish', icon: FileSignature, color: '#C5F82A', category: 'convert', defaultConfig: {} },
  { type: 'follow_up', label: 'Follow-up', description: 'Qayta aloqa', icon: Clock, color: '#27292F', category: 'convert', defaultConfig: { delayDays: 1 } },
  { type: 'decision', label: 'Qaror', description: 'Qaror qabul qilish', icon: GitBranch, color: '#FF7849', category: 'convert', defaultConfig: {} },
  { type: 'opportunity', label: 'Imkoniyat', description: 'Sotish imkoniyati', icon: Target, color: '#C5F82A', category: 'convert', defaultConfig: { value: 0 } },
  { type: 'conversion', label: 'Konversiya', description: 'Muvaffaqiyatli bitim', icon: CheckCircle2, color: '#10B981', category: 'end', defaultConfig: {} },
  { type: 'lost_opportunity', label: 'Yo\'qotilgan', description: 'Imkoniyat yo\'qolgan', icon: XCircle, color: '#EF4444', category: 'end', defaultConfig: {} },
  { type: 'end', label: 'Tugash', description: 'Voronka tugashi', icon: Flag, color: '#6B7280', category: 'end', defaultConfig: {} },
];

export function getNodeType(type: string): FunnelNodeTypeConfig | undefined {
  return FUNNEL_NODE_TYPES.find(n => n.type === type);
}
