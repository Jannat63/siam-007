import { ServicePage, serviceMeta } from "@/components/pages/ServicePage";

export const metadata = serviceMeta("aeo");

export default function Page() {
  return <ServicePage slug="aeo" />;
}
