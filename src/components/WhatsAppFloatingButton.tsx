import { useCatalog } from '../hooks/useCatalog';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

export function WhatsAppFloatingButton() {
  const { data } = useCatalog();
  const href = buildWhatsAppUrl(
    data.settings.whatsappNumber,
    `Olá! Vim pelo catálogo da ${data.settings.companyName} e gostaria de tirar uma dúvida ou solicitar um orçamento.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar pelo WhatsApp com Paranhos Personalizados"
      className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-950/25 transition-all hover:scale-[1.03] hover:bg-emerald-500 active:scale-[0.98] sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">Orçamento no WhatsApp</span>
    </a>
  );
}
