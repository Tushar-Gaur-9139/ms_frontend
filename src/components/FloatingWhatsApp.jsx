import { motion } from 'framer-motion'

const message = encodeURIComponent('Hi M.S. Enterprises, I need help with an order or product.')
const whatsappUrl = `https://wa.me/918287110228?text=${message}`

export default function FloatingWhatsApp() {
  return <motion.a
    href={whatsappUrl}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat with M.S. Enterprises on WhatsApp"
    title="Chat with us on WhatsApp"
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    whileHover={{ scale: 1.08, y: -3 }}
    whileTap={{ scale: 0.95 }}
    transition={{ type: 'spring', stiffness: 360, damping: 20 }}
    className="store-chat group fixed bottom-5 right-5 z-[39] flex h-14 w-14 items-center justify-center rounded-full bg-olive-700 text-white shadow-lg ring-4 ring-paper transition-colors hover:bg-olive-600 sm:bottom-7 sm:right-7"
  >
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.7 14.9L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.3a8.3 8.3 0 0 1-4.24-1.16l-.31-.19-3.08.82.81-3-.2-.32A8.3 8.3 0 1 1 12 20.3Z" />
      <path d="M16.5 14.1c-.24-.12-1.44-.71-1.66-.79-.22-.08-.38-.12-.54.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06a6.67 6.67 0 0 1-3.32-2.9c-.24-.42.24-.4.7-1.31.08-.16.04-.3-.02-.42-.06-.12-.54-1.32-.74-1.81-.2-.48-.4-.41-.54-.42h-.46c-.16 0-.42.06-.64.3-.22.24-.84.83-.84 2.02s.86 2.34.98 2.5c.12.16 1.7 2.6 4.12 3.64 1.53.66 2.13.72 2.9.6.47-.07 1.44-.59 1.64-1.15.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.44-.28Z" />
    </svg>
    <span className="pointer-events-none absolute right-[68px] whitespace-nowrap rounded-lg bg-olive-950 px-3 py-2 text-caption font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Chat with us</span>
  </motion.a>
}
