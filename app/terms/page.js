import Link from "next/link";
import InformationPage from "@/components/InformationPage";

export const metadata = {
  title: "Terms and Conditions",
  description: "Website terms, acceptable use and project responsibilities for AivoraNext AI and automation services.",
};

export default function Terms() {
  return (
    <InformationPage
      title={metadata.title}
      updated="19 December 2026"
      intro="These terms apply when you use the AivoraNext website or enquire about our services. AivoraNext is a sole proprietorship based in Ahmedabad, Gujarat, India."
      sections={[
        ["Website and project scope", "Use this site to evaluate our services and contact us. An enquiry or pilot discussion does not place an order or start a subscription. If you act for an organisation, make sure you have permission to share its information."],
        ["Fees and cancellation", "Your proposal or service agreement sets out deliverables, pricing, taxes, payment dates, support, cancellation and any refund rights. That agreement takes priority for the project. Check who pays for third-party usage, such as calls or messages, before starting a pilot."],
        ["Acceptable use", "Do not interfere with the site, attempt to access someone else’s data, submit malicious files, impersonate another person or use our tools for spam, fraud or harassment. We may restrict website access to address abuse or security risks."],
        ["Ownership and permissions", "AivoraNext and its licensors retain rights to the site’s text, software and designs. You may share links and use the material internally to evaluate our services. Obtain permission before republishing it unless the law permits your use. You retain rights in materials you provide. Your project agreement governs custom code and deliverables."],
        ["Business communications", <>
          Connect only accounts you are authorised to manage. Obtain the permissions
          needed to contact people, honour opt-outs and provide required notices
          before recording calls. For WhatsApp, follow the{" "}
          <a href="https://business.whatsapp.com/policy">WhatsApp Business Messaging Policy</a>,
          including applicable template rules. Provide a way to reach a person.
        </>],
        ["AI and third parties", "Review automated replies before relying on them for important decisions. Examples on this site illustrate possible workflows. Results depend on your data, configuration and testing. External services have their own terms. Meta controls account eligibility, approval and delivery on its platform."],
        ["Website availability and liability", "We cannot guarantee uninterrupted access or error-free website content. To the extent permitted by law, AivoraNext excludes liability for indirect losses arising from use of this website. This does not limit rights or remedies that the law protects, or change our obligations under a project agreement."],
        ["Privacy and deletion", <>Read our <Link href="/privacy">Privacy Policy</Link> to understand how we handle information. You can also <Link href="/data-deletion">request data deletion</Link> without signing in.</>],
        ["Changes and disputes", "We publish revisions here with a new date. Indian law governs these website terms, subject to any mandatory protections that apply where you live. For questions or disputes, email us below with the relevant page or project reference."],
      ]}
    />
  );
}
