import { useLanguage } from '../i18n/LanguageContext';

export function VenueInfoStrip() {
  const { t } = useLanguage();

  const items = [
    {
      id: 'halls',
      label: t.infoStrip.hallsLabel,
      value: t.infoStrip.hallsValue,
      href: '#halls',
    },
    {
      id: 'pavilions',
      label: t.infoStrip.pavilionsLabel,
      value: t.infoStrip.pavilionsValue,
      href: '#pavilions',
    },
    {
      id: 'location',
      label: t.infoStrip.locationLabel,
      value: t.infoStrip.locationValue,
      href: '#inquiry',
    },
  ];

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    event.preventDefault();
    const target = document.getElementById(href.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      aria-label={t.infoStrip.ariaLabel}
      className="surface-espresso border-y border-[#C9A66B]/22 text-[#F8F5EF]"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-8 md:px-[7vw]">
        <dl className="grid grid-cols-1 divide-y divide-[#C9A66B]/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {items.map((item) => (
            <div
              key={item.id}
              className="py-6 sm:px-8 sm:py-8 sm:first:pl-0 sm:last:pr-0 md:px-10"
            >
              <a
                href={item.href}
                onClick={(e) => handleAnchorClick(e, item.href)}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A66B]"
              >
                <dt className="text-[12.5px] font-normal tracking-[0.04em] text-[#F8F5EF]/72">
                  {item.label}
                </dt>
                <dd className="mt-2 font-display text-[clamp(24px,2.5vw,34px)] font-normal leading-[1.15] tracking-[0.01em] tabular-nums text-[#E4CFA7] transition-colors duration-300 group-hover:text-[#F8F5EF]">
                  {item.value}
                </dd>
              </a>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
