'use client';

import { useState } from 'react';

export default function ShareActions() {
  const [copied, setCopied] = useState(false);

  async function copyProductLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return <div className="share-row"><b>Share:</b><a href="https://www.facebook.com/" aria-label="Share on Facebook">f</a><a href="https://www.instagram.com/" aria-label="Open Instagram">◎</a><a href="https://wa.me/919004121413" aria-label="Share on WhatsApp">◉</a><button type="button" onClick={copyProductLink} aria-label="Copy product link">▢</button>{copied && <span className="copy-status" role="status">Link copied</span>}</div>;
}
