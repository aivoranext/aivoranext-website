import Link from "next/link";
import InformationPage from "@/components/InformationPage";

export const metadata = {
  title: "Privacy Policy",
  description: "How AivoraNext handles enquiries and business messaging data, and how to request access or deletion.",
};

export default function Privacy() {
  return (
    <InformationPage title={metadata.title}
      intro="This notice covers enquiries to AivoraNext and the information we process when a business uses our messaging services."
      sections={[
        ["Website enquiries", "When you contact us, we use your name, work email, service selection and project details to respond and assess your project. You may also share your phone number, company and call volume. Our contact form sends these details through an n8n workflow."],
        ["Business messaging", "When a client connects a WhatsApp Business account, the integration may process account and phone number identifiers, templates, customer phone numbers, messages, attachments, timestamps and delivery status. These help route conversations, reply to customers and troubleshoot delivery."],
        ["Who handles your data", "The business you message decides how to handle your enquiry. We process conversations on its instructions. Depending on the setup, information may pass through Meta, hosting providers, automated response services and the business’s customer support or CRM tools."],
        ["Retention", "How long records are needed depends on the enquiry, the client’s instructions and any legal recordkeeping obligations. Contact us for the retention period that applies to your specific workflow."],
        ["Your choices", <>Contact the business you messaged to stop updates or ask about your conversation. For access, corrections or deletion, email us below or follow our <Link href="/data-deletion">data deletion instructions</Link>. Please keep passwords, verification codes and identity documents out of your request.</>],
      ]}
    />
  );
}
