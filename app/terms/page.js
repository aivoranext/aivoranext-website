import Link from "next/link";
import InformationPage from "@/components/InformationPage";

export const metadata = {
  title: "Terms of Service",
  description: "Terms for using the AivoraNext website and requesting AI automation services.",
};

export default function Terms() {
  return (
    <InformationPage title={metadata.title}
      intro="These terms cover your use of the AivoraNext website and enquiries about our AI and automation services."
      sections={[
        ["Project enquiries", "Submitting an enquiry does not place an order or start a subscription. We agree on scope, pricing, support and delivery separately with each client. Your signed agreement governs the project."],
        ["Responsible use", "Only provide information you have permission to share. Do not attempt to access another customer’s records, disrupt the site or use our services for impersonation, spam or deception."],
        ["WhatsApp messaging", <>Businesses using an integration must have authority to connect their account, obtain appropriate permission to message customers and honour opt-outs. Follow the <a href="https://business.whatsapp.com/policy">WhatsApp Business Messaging Policy</a>. Meta controls eligibility, template approval and platform availability.</>],
        ["Automated replies", "Automated answers can contain errors. Check important information with a person before acting on it. Businesses should provide customers with a way to reach their team."],
        ["Privacy and support", <>Read our <Link href="/privacy">privacy policy</Link> or <Link href="/data-deletion">request deletion</Link>. For questions about these terms, contact AivoraNext in Ahmedabad, Gujarat, India, using the email below.</>],
      ]}
    />
  );
}
