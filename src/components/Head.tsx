import { useEffect } from "react";

interface HeadProps {
  title: string;
  description?: string;
  canonical?: string;
}

export const Head: React.FC<HeadProps> = ({ title, description, canonical }) => {
  useEffect(() => {
    document.title = title;
    if (description) {
      let el = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
      if (!el) { el = document.createElement('meta'); el.name = 'description'; document.head.appendChild(el); }
      el.content = description;
    }
    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
      link.href = canonical;
    }
  }, [title, description, canonical]);
  return null;
};
