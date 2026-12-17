import { ServicePage, serviceMeta } from "@/components/pages/ServicePage";

export const metadata = serviceMeta("geo");

export default function Page() {
  return <ServicePage slug="geo" />;
}
