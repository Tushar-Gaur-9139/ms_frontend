export default function BrandLogo({ compactOnMobile = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src="/favicon.svg" alt="" width="40" height="40" className="shrink-0" />
      <span className={compactOnMobile ? 'hidden min-[480px]:block' : 'block'}>
        <span className="block whitespace-nowrap text-sm font-extrabold">M.S. Enterprises</span>
        <span className="block whitespace-nowrap text-[10px] font-semibold tracking-wide">Spare parts &amp; accessories</span>
      </span>
    </span>
  )
}
