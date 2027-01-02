import type { ContactInfo } from '@/lib/contact'

// Add or edit answers here. Only publish facts you are sure of.
export type FaqItem = { question: string; answer: string }
export type FaqGroup = { id: string; title: string; items: FaqItem[] }

function formatWhatsAppNumber(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (digits.startsWith('230') && digits.length === 11) return `+230 ${digits.slice(3, 7)} ${digits.slice(7)}`
  if (digits.length > 7 && digits.length <= 15) return `+${digits.slice(0, digits.length - 7)} ${digits.slice(-7, -4)} ${digits.slice(-4)}`
  return digits || value
}

export function getFaqGroups(contact: ContactInfo): FaqGroup[] {
  return [
    { id: 'ordering', title: 'Ordering', items: [
      { question: 'How do I place an order or get a quote?', answer: 'Browse the catalog, open the product you need and tap Enquire on WhatsApp. Your message arrives with the product name already filled in. We confirm availability and pricing with you directly.' },
      { question: 'Can I buy online or see prices on the website?', answer: 'The website is a catalog, not an online shop. We confirm availability and pricing with you directly on WhatsApp for every enquiry.' },
      { question: 'What if I cannot find the product I need?', answer: 'Message us on WhatsApp with what you are looking for and we will let you know whether we can supply it.' },
    ] },
    { id: 'products', title: 'Products', items: [
      { question: 'What does Prodent supply?', answer: 'Prodent supplies dental instruments, surgical instruments and dental materials to dentists, clinics and surgical buyers across Mauritius.' },
      { question: 'Can I download a catalog?', answer: 'Yes, where a PDF catalog is available you will find a Download PDF button on the catalog and category pages.' },
    ] },
    { id: 'about-prodent', title: 'About Prodent', items: [
      { question: 'Where is Prodent based?', answer: `Prodent Ltd is based in ${contact.location} and supplies customers across Mauritius.` },
      { question: 'How can I contact you?', answer: `The fastest way is WhatsApp on ${formatWhatsAppNumber(contact.whatsappNumber)}. You can also call ${contact.phone} or email ${contact.email}.` },
    ] },
  ]
}
