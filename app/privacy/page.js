import Link from "next/link";
import InformationPage from "@/components/InformationPage";

export const metadata = {
  title: "Privacy Policy",
  description: "How AivoraNext handles website enquiries, calls and business messages, and how to request access, correction or deletion.",
};

export default function Privacy() {
  return (
    <InformationPage
      title={metadata.title}
      updated="19 December 2026"
      intro="AivoraNext is a sole proprietorship based in Ahmedabad, India. This policy explains how we use information when you contact us and when we help another business respond to you."
      sections={[
        ["Who handles your information", <>
          If you contact AivoraNext directly, we decide how to handle your enquiry.
          If you call or message one of our clients, that business normally decides why
          your information is needed and how long to keep it. We process it on the
          client’s instructions. Its privacy notice also applies.
        </>],
        ["Website enquiries", <>
          We use your name, work email, selected service and project description to
          respond, assess the work and prepare a proposal. You may also supply your
          phone number, company and call volume. Our form sends these details through
          n8n Cloud for routing. Please leave out customer records, passwords and IDs.
        </>],
        ["Site visits and cookies", <>
          When you load a page, our hosting and media providers, including Cloudinary,
          may receive your IP address, browser information, requested file and time of
          access to deliver content and diagnose errors. This website does not set advertising
          cookies directly. You can control cookies in your
          browser. External sites such as LinkedIn have their own privacy settings.
        </>],
        ["Calls and messages", <>
          Depending on the service, a client may provide customer contact details,
          an order reference or an appointment record. A voice workflow may process
          audio, transcripts and call times. A WhatsApp integration may process
          phone numbers, messages, attachments, account IDs, templates and delivery
          status to answer questions, send requested updates or route a case to staff.
        </>],
        ["AI and human support", <>
          A configured workflow may send relevant parts of a conversation to a speech
          or AI provider to transcribe audio, draft a reply or summarise a request.
          Automated responses can be wrong. Ask the business for a human review of
          important information or for details about its recording and AI settings.
        </>],
        ["Sharing and processing locations", <>
          Depending on the project, recipients may include the client’s support team,
          its CRM, Meta for WhatsApp, and providers of hosting, telephony, email and
          automation. Processing may take place outside India depending on the services
          selected. We may also disclose records when required by law. Contact us for
          information about the providers used for a particular project.
        </>],
        ["Retention and security", <>
          For enquiries, we consider whether discussions are active and whether records
          are needed for a project, dispute or legal obligation. For client data, retention
          depends on the client’s instructions, service settings and applicable law.
          Removing a live record may leave a backup until it rotates out. No online
          channel is completely secure. Report a suspected disclosure using the contact
          below without including the exposed content.
        </>],
        ["Your choices", <>
          You can ask for access, correction or <Link href="/data-deletion">deletion</Link>,
          withdraw consent where processing relies on it, or ask us to stop promotional
          contact. To stop a client’s messages, use its opt-out instructions or contact
          that business directly. We may need to verify your connection to the record
          before acting. You can also raise a concern on behalf of a child in your care.
        </>],
        ["Privacy requests and complaints", <>
          Email <a href="mailto:info@aivoranext.com?subject=Privacy%20request">info@aivoranext.com</a> with
          the subject “Privacy request” and a brief description. For a client interaction,
          include the business name and approximate date. To escalate an unresolved
          request, reply with the original reference and ask for proprietor review.
          You may also contact the relevant authority where applicable.
        </>],
        ["Policy updates", "We’ll update the date on this page when our practices change and provide additional notice where required."],
      ]}
    />
  );
}
