import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink } from 'lucide-react';

export function EvidenceLink({
  url,
  label,
}: {
  url: string;
  label: string;
}) {
  const isExternal = /^https?:\/\//i.test(url);
  if (isExternal) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
      >
        {label}
        <ExternalLink className="h-3 w-3" />
      </a>
    );
  }
  return (
    <Link
      to={url}
      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
    >
      {label}
      <ArrowUpRight className="h-3 w-3" />
    </Link>
  );
}
