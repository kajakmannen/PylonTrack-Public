import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { Navbar } from '../src/components/layout/Navbar';

describe('App routing', () => {
  it('renders the home page by default and sets the document title', async () => {
    render(<App />);
    expect(
      await screen.findByRole('heading', { level: 1, name: /High-speed racing/ }),
    ).toBeInTheDocument();
    expect(document.title).toContain('Home');
  });

  it('switches pages when the hash changes', async () => {
    render(<App />);
    act(() => {
      window.location.hash = '#/about';
    });
    await waitFor(() => {
      expect(document.title).toContain('About');
    });
  });

  it('renders the not-found page for unknown routes', async () => {
    window.location.hash = '#/does-not-exist';
    render(<App />);
    expect(await screen.findByText('Page not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Return home' })).toHaveAttribute('href', '#/');
  });
});

describe('Navbar', () => {
  it('toggles the mobile navigation and closes it after choosing a link', () => {
    render(<Navbar currentPath="/" />);
    const toggle = screen.getByRole('button', { name: 'Open navigation menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById('mobile-navigation')).toBeNull();

    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    const mobileNav = document.getElementById('mobile-navigation');
    expect(mobileNav).not.toBeNull();

    const mobileLinks = mobileNav?.querySelectorAll('a') ?? [];
    const technologyLink = Array.from(mobileLinks).find(
      (a) => a.getAttribute('href') === '#/technology',
    );
    expect(technologyLink).toBeDefined();
    if (technologyLink) fireEvent.click(technologyLink);
    expect(document.getElementById('mobile-navigation')).toBeNull();
  });

  it('marks the current route with aria-current', () => {
    render(<Navbar currentPath="/media" />);
    const current = screen
      .getAllByRole('link', { name: 'Videos' })
      .find((a) => a.hasAttribute('aria-current'));
    expect(current).toHaveAttribute('aria-current', 'page');
  });
});
