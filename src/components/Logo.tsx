import Link from "next/link";
import { Bee } from "./Sprite";

export function Logo({ href = "/", size = 36, label = "Dokanbee হোম" }: { href?: string; size?: number; label?: string }) {
  return (
    <Link className="logo" href={href} aria-label={label}>
      <Bee size={size} />
      <span>
        dokan<b>bee</b>
      </span>
    </Link>
  );
}
