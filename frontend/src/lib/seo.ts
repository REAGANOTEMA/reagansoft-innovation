import { useEffect } from 'react';
import { APP_BASE, CANONICAL_ORIGIN, asset } from './env';

export function usePageMeta(title: string, description?: string, image?: string) {
  const socialImage = image ? `${CANONICAL_ORIGIN}${asset(image)}` : undefined;
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    const rawPath = window.location.pathname;
    const path = APP_BASE && (rawPath === APP_BASE || rawPath.startsWith(`${APP_BASE}/`))
      ? rawPath.slice(APP_BASE.length) || '/'
      : rawPath;
    const cleanPath = path === '/' ? '/' : path.replace(/\/+$/, '') || '/';
    const canonicalUrl = `${CANONICAL_ORIGIN}${cleanPath}`;
    const changed: Array<{ node: Element; attribute: string; previous: string | null; created: boolean }> = [];

    function updateAttribute(
      selector: string,
      tagName: 'link' | 'meta',
      identifyingAttribute: string,
      identifyingValue: string,
      attribute: string,
      value: string,
    ) {
      let node = document.head.querySelector(selector);
      const created = !node;
      if (!node) {
        node = document.createElement(tagName);
        node.setAttribute(identifyingAttribute, identifyingValue);
        document.head.appendChild(node);
      }
      changed.push({ node, attribute, previous: node.getAttribute(attribute), created });
      node.setAttribute(attribute, value);
    }

    updateAttribute('link[rel="canonical"]', 'link', 'rel', 'canonical', 'href', canonicalUrl);
    updateAttribute('meta[property="og:url"]', 'meta', 'property', 'og:url', 'content', canonicalUrl);
    updateAttribute('meta[property="og:title"]', 'meta', 'property', 'og:title', 'content', title);
    updateAttribute('meta[name="twitter:title"]', 'meta', 'name', 'twitter:title', 'content', title);
    if (description) {
      updateAttribute('meta[name="description"]', 'meta', 'name', 'description', 'content', description);
      updateAttribute('meta[property="og:description"]', 'meta', 'property', 'og:description', 'content', description);
      updateAttribute('meta[name="twitter:description"]', 'meta', 'name', 'twitter:description', 'content', description);
    }
    if (socialImage) {
      updateAttribute('meta[property="og:image"]', 'meta', 'property', 'og:image', 'content', socialImage);
      updateAttribute('meta[name="twitter:image"]', 'meta', 'name', 'twitter:image', 'content', socialImage);
    }

    return () => {
      document.title = previousTitle;
      changed.reverse().forEach(({ node, attribute, previous, created }) => {
        if (created) node.remove();
        else if (previous !== null) node.setAttribute(attribute, previous);
        else node.removeAttribute(attribute);
      });
    };
  }, [title, description, socialImage]);
}
