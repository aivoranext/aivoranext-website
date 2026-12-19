import Link from "next/link";
import InformationPage from "@/components/InformationPage";

export const metadata = {
  title: "WhatsApp Business Automation",
  description: "Plan a WhatsApp support pilot with AivoraNext, from customer questions and order updates to handover to your team.",
};

export default function WhatsApp() {
  return (
    <InformationPage service title={metadata.title}
      intro="Planning a WhatsApp pilot? Start with one question your team answers every day, like “Where’s my order?”"
      sections={[
        ["A support conversation", "A customer sends an order reference. After an identity check, the workflow looks up the order in your system and replies with the latest delivery estimate. If the order is missing or delayed, a team member receives the conversation and takes over."],
        ["Your account and number", "We’re preparing an integration with the WhatsApp Business Platform. For eligible accounts, Coexistence can let staff keep using the WhatsApp Business app on their existing number. The planned setup keeps account ownership and direct Meta billing with your business. Availability depends on Meta approval and account eligibility."],
        ["Customer choice", "For outbound updates, we plan how to collect permission, use approved templates where required and stop messages when a customer opts out. Customers should always know how to reach a person."],
        ["Data protection", <>Before a pilot, we map which fields the workflow needs, who can view messages and when records should be deleted. Read our <Link href="/privacy">privacy policy</Link> or <Link href="/data-deletion">request data deletion</Link>.</>],
      ]}
    />
  );
}
