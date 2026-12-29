import { getClinicBundle } from "@/lib/clinic-data";
import { DemoNoticeBanner } from "@/components/public/DemoNoticeBanner";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { WhatsAppWidget } from "@/components/public/WhatsAppWidget";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings, hours, socials, publishedServices } = await getClinicBundle();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F3]">
      <DemoNoticeBanner
        visible={settings.is_demo_notice_visible === 1}
        clinicName={settings.clinic_name}
      />
      <Navbar
        clinicName={settings.clinic_name}
        city={settings.city}
        logoUrl={settings.logo_url}
      />
      <main className="flex-1">{children}</main>
      <Footer
        settings={settings}
        hours={hours}
        socials={socials}
        services={publishedServices}
      />
      <WhatsAppWidget
        clinicName={settings.clinic_name}
        whatsappNumber={settings.whatsapp_number}
        defaultMessage={settings.whatsapp_default_message}
      />
    </div>
  );
}
