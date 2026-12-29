import Link from "next/link";
import { Info } from "lucide-react";

interface DemoNoticeBannerProps {
  visible: boolean;
  clinicName: string;
}

export function DemoNoticeBanner({ visible, clinicName }: DemoNoticeBannerProps) {
  if (!visible) return null;

  return (
    <div className="border-b border-[#E4DFD3] bg-[#F1EFE8] text-[#455652]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#B69A76]" />
          <span>
            Version vitrine configurable —{" "}
            <strong className="font-semibold text-[#213A36]">{clinicName}</strong> est
            une identité de travail temporaire modifiable avec vos informations réelles.
          </span>
        </div>
        <Link
          href="/admin/cabinet"
          className="font-medium text-[#213A36] underline decoration-[#D8C9AE] underline-offset-4 transition-colors hover:text-[#567C72]"
        >
          Personnaliser dans l&apos;administration
        </Link>
      </div>
    </div>
  );
}
