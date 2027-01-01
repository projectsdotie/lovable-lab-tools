import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface FooterProps {
  className?: string;
}

/** Global footer metadata sub-bar with legal links and BizOp.ie attribution. */
export function Footer({ className }: FooterProps) {
  return (
    <footer
      className={cn(
        "w-full border-t border-border bg-background/80 backdrop-blur-md",
        className
      )}
    >
      <div className="mx-auto flex w-full flex-col sm:flex-row items-center justify-between gap-2 px-6 py-3 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>© {new Date().getFullYear()} Lovable Lab Tools</span>
          <nav aria-label="Legal" className="flex items-center gap-3">
            <Link to="/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link to="/cookies" className="hover:text-foreground transition-colors">
              Cookies
            </Link>
          </nav>
        </div>

        <a
          href="https://bizop.ie"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <img
            src="/artwork/bizop_icon.png"
            alt="BizOp.ie"
            width={18}
            height={18}
            className="h-[18px] w-[18px] shrink-0 rounded-[4px] object-contain"
          />
          <span>BizOp.ie - Our Digital Transformation Agent.</span>
        </a>
      </div>
    </footer>
  );
}
