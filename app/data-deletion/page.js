import InformationPage from "@/components/InformationPage";

export const metadata = {
  title: "Data Deletion Instructions",
  description: "Request removal of enquiry or WhatsApp integration data handled by AivoraNext.",
};

export default function Deletion() {
  return (
    <InformationPage title="Request data deletion"
      intro="You can request deletion by email, even if you no longer have access to the integration."
      sections={[
        ["1. Contact us", <>Email <a href="mailto:info@aivoranext.com?subject=Data%20deletion%20request">info@aivoranext.com</a> with the subject “Data deletion request”. If you contacted a business through WhatsApp, you can also contact that business directly.</>],
        ["2. Identify the records", "For a website enquiry, write from the email address you used. For WhatsApp, include the business name, approximate date and last four digits of the messaging number. If you manage the integration, include your business account ID. Avoid sending chat transcripts, passwords, access tokens or ID documents."],
        ["3. Confirm ownership", "We may ask you to confirm control of the email address or phone number. When a client controls the records, we coordinate the request with that business."],
        ["4. Check the outcome", "We’ll reply by email with the outcome and explain any records we need to retain. Reply to the same thread for a status update. Deleting records from our systems does not erase copies on other people’s devices or in independently managed services."],
      ]}
    />
  );
}
