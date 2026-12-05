import { useEffect, useMemo, useRef } from "react";
import { renderPage } from "@site-backbone/builder";
import type { Block, Page, Site } from "@site-backbone/builder";
import type { DesignSystem } from "@site-backbone/core";
import { hydrateCatalog } from "@site-backbone/builder";

type Props = {
  site: Site; page: Page; theme: DesignSystem; editor: boolean; selected: string;
  onPage(id: string): void; onBlock(id: string): void;
  onEdit(id: string, field: "title" | "text", value: string): void;
};

export function Canvas({ site, page, theme, editor, selected, onPage, onBlock, onEdit }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const props = useRef({ onPage, onBlock, onEdit, selected });
  props.current = { onPage, onBlock, onEdit, selected };
  const doc = useMemo(() => renderPage(site, page, theme, { editor, preview: true }), [site, page, theme, editor]);
  const highlight = () => {
    const frameDoc = ref.current?.contentDocument;
    for (const section of frameDoc?.querySelectorAll("[data-block]") ?? []) {
      section.classList.toggle("selected", editor && section.getAttribute("data-block") === props.current.selected);
    }
  };

  useEffect(highlight, [selected, editor]);
  const scroll = useRef(new Map<string, number>());
  const previous = useRef<{ document?: Document; detach?: () => void }>({});
  function bind() {
    previous.current.detach?.();
    const frame = ref.current?.contentDocument;
    if (!frame) return;
    if (previous.current.document !== frame) {
      previous.current.document = frame;
      void hydrateCatalog(frame);
    }
    frame.defaultView?.scrollTo(0, scroll.current.get(page.id) ?? 0);
    const rememberScroll = () => scroll.current.set(page.id, frame.defaultView?.scrollY ?? 0);
    const click = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const link = target?.closest<HTMLAnchorElement>("a");
      const section = target?.closest<HTMLElement>("[data-block]");
      const pageLink = link?.dataset.page;
      if (pageLink) {
        event.preventDefault();
        props.current.onPage(pageLink);
      } else if (editor && section?.dataset.block && !target?.closest("[contenteditable]")) {
        if (link) event.preventDefault();
        props.current.onBlock(section.dataset.block);
      } else if (link && !editor) {
        const href = link.getAttribute("href") || "";
        if (href.startsWith("#")) return;
        event.preventDefault();
        if (href.startsWith("./") || href.startsWith("../")) {
          const slug = new URL(href, `https://preview.invalid/${page.slug ? page.slug + "/" : ""}`).pathname.replace(/^\/|\/$/g, "");
          const candidate = site.pages.find(item => item.slug === slug);
          if (candidate) props.current.onPage(candidate.id);
        } else if (href.startsWith("https://") || href.startsWith("mailto:")) {
          window.open(href, "_blank", "noopener,noreferrer");
        }
      }
    };
    const doubleClick = (event: MouseEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLElement>("[data-field]");
      const section = target?.closest<HTMLElement>("[data-block]");
      const field = target?.dataset.field;
      const id = section?.dataset.block;
      if (!editor || !target || !id || (field !== "title" && field !== "text")) return;
      target.contentEditable = "plaintext-only";
      target.focus();
      const raw = site.pages.find(candidate => candidate.id === page.id)?.blocks.find(block => block.id === id)?.[field];
      if (raw !== undefined) target.textContent = raw;
      const finish = () => {
        target.removeAttribute("contenteditable");
        const updated = target.innerText.trim();
        if (raw !== updated) props.current.onEdit(id, field, updated);
      };
      target.addEventListener("blur", finish, { once: true });
      target.addEventListener("keydown", event => {
        if (event.key === "Escape" || (event.key === "Enter" && (field === "title" || event.ctrlKey || event.metaKey))) {
          event.preventDefault();
          target.blur();
        }
      });
    };
    const submit = (event: SubmitEvent) => event.preventDefault();
    frame.defaultView?.addEventListener("scroll", rememberScroll);
    frame.addEventListener("click", click);
    frame.addEventListener("dblclick", doubleClick);
    frame.addEventListener("submit", submit);
    previous.current.detach = () => {
      frame.defaultView?.removeEventListener("scroll", rememberScroll);
      frame.removeEventListener("click", click);
      frame.removeEventListener("dblclick", doubleClick);
      frame.removeEventListener("submit", submit);
    };
    highlight();
  }
  useEffect(() => {
    if (ref.current?.contentDocument?.querySelector(".web-nav")) bind();
  }, [editor]);
  return <iframe ref={ref} title="Website-Vorschau" sandbox="allow-same-origin" srcDoc={doc} onLoad={bind} />;
}

export function changedBlock(block: Block, field: "title" | "text", value: string) {
  return { ...block, [field]: value };
}
