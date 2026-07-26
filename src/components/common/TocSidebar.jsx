import React, { useState, useEffect, useRef } from 'react';

// sections: [{ id: string, label: string }]
export default function TocSidebar({ sections = [] }) {
  const [active, setActive] = useState(sections[0]?.id ?? '');
  const observerRef = useRef(null);

  useEffect(() => {
    if (!sections.length) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter(e => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observerRef.current.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, [sections]);

  if (!sections.length) return null;

  return (
    <aside className="hidden lg:block w-56 flex-shrink-0">
      <div className="sticky top-24 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-3">Contents</p>
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={e => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); }}
            className={`block text-sm py-1.5 px-3 rounded-lg transition-colors ${
              active === id
                ? 'text-primary bg-primary/10 font-medium'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {label}
          </a>
        ))}
      </div>
    </aside>
  );
}
