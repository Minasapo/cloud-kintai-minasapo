import { designTokenVar } from "@shared/designSystem";
import type { CSSProperties } from "react";

interface FooterProps {
  themeColor?: string;
}

const FOOTER_ACCENT = designTokenVar("component.footer.accent", "#43D1B0");
const FOOTER_BACKGROUND = designTokenVar(
  "component.footer.background",
  "linear-gradient(180deg, #F8FAF9 0%, #E8F8FA 100%)",
);
const FOOTER_BORDER = designTokenVar(
  "component.footer.borderColor",
  "rgba(68, 195, 210, 0.12)",
);
const FOOTER_TEXT = designTokenVar("component.footer.textColor", "#45574F");
const FOOTER_MUTED_TEXT = designTokenVar(
  "component.footer.mutedTextColor",
  "#5E726A",
);
const FOOTER_PADDING_X = designTokenVar("component.footer.paddingX", "16px");
const FOOTER_PADDING_Y = designTokenVar("component.footer.paddingY", "14px");
const FOOTER_CONTENT_MAX_WIDTH = designTokenVar(
  "component.footer.contentMaxWidth",
  "960px",
);

const Footer = ({ themeColor }: FooterProps) => (
  <footer
    role="contentinfo"
    className="border-t bg-[image:var(--footer-background)]"
    style={
      {
        "--footer-accent": themeColor ?? FOOTER_ACCENT,
        "--footer-background": FOOTER_BACKGROUND,
        "--footer-border": FOOTER_BORDER,
        "--footer-text": FOOTER_TEXT,
        "--footer-muted-text": FOOTER_MUTED_TEXT,
        "--footer-padding-x": FOOTER_PADDING_X,
        "--footer-padding-y": FOOTER_PADDING_Y,
        "--footer-content-max-width": FOOTER_CONTENT_MAX_WIDTH,
        borderColor: "var(--footer-border)",
      } as CSSProperties & Record<`--${string}`, string>
    }
  >
    <div className="mx-auto flex w-full max-w-[var(--footer-content-max-width)] flex-col items-center gap-0.5 px-4 py-3 text-center sm:gap-1 sm:px-[var(--footer-padding-x)] sm:py-[var(--footer-padding-y)]">
      <p
        className="m-0 break-words text-[11px] leading-4 sm:text-xs sm:leading-5"
        style={{ color: "var(--footer-muted-text)" }}
      >
        © 2026 Virtual Tech Japan Inc.
      </p>
    </div>
  </footer>
);

export default Footer;
