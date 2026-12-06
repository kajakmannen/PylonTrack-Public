import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { navItems } from '../../content/navigation';
import { hrefFor } from '../../lib/router';
import { Wordmark } from '../ui/Wordmark';
import { Button } from '../ui/Button';

interface NavbarProps {
  currentPath: string;
}

export function Navbar({ currentPath }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-graphite-900/85 shadow-[inset_0_-2px_0_var(--color-racing-red)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href={hrefFor('/')} className="min-w-0 xl:shrink-0">
          <Wordmark />
        </a>

        <nav aria-label="Primary" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {navItems.map((item) => {
              const active = item.path === currentPath;
              return (
                <li key={item.path}>
                  <a
                    href={hrefFor(item.path)}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-md px-2 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                      active
                        ? 'bg-graphite-800 text-graphite-50 shadow-[inset_0_-2px_0_var(--color-racing-red)]'
                        : 'text-graphite-300 hover:text-graphite-50'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="xl:hidden">
          <Button
            variant="secondary"
            ariaExpanded={menuOpen}
            ariaControls="mobile-navigation"
            ariaLabel={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => {
              setMenuOpen((open) => !open);
            }}
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-4" />
            ) : (
              <Menu aria-hidden="true" className="size-4" />
            )}
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
          </Button>
        </div>
      </div>

      {menuOpen && <MobileNav currentPath={currentPath} onNavigate={closeMenu} />}
    </header>
  );
}

interface MobileNavProps {
  currentPath: string;
  onNavigate: () => void;
}

export function MobileNav({ currentPath, onNavigate }: MobileNavProps) {
  return (
    <nav
      id="mobile-navigation"
      aria-label="Mobile"
      className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-graphite-700 bg-graphite-900 xl:hidden"
    >
      <ul className="mx-auto flex max-w-6xl flex-col px-4 py-3 sm:px-6">
        {navItems.map((item) => {
          const active = item.path === currentPath;
          return (
            <li key={item.path}>
              <a
                href={hrefFor(item.path)}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col gap-0.5 border-l-2 px-4 py-3 transition-colors duration-200 ${
                  active
                    ? 'border-racing-red bg-graphite-800 text-graphite-50'
                    : 'border-transparent text-graphite-200 hover:bg-graphite-800/60 hover:text-graphite-50'
                }`}
              >
                <span className="font-semibold">{item.label}</span>
                <span className="text-xs text-graphite-400">{item.description}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
