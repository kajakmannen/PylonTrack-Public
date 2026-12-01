import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { hrefFor } from '../lib/router';
import { SearchX } from 'lucide-react';

export function NotFoundPage() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 py-24 text-center sm:px-6">
      <EmptyState
        icon={<SearchX aria-hidden="true" className="size-8" />}
        title="Page not found"
        description="This route does not exist. Use the navigation to find what you are looking for."
      />
      <ButtonLink href={hrefFor('/')}>Return home</ButtonLink>
    </section>
  );
}
