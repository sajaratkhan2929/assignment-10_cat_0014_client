import Manage from "@/components/Manage";

export default function Page() {
  return <Manage title="Service areas" url="/admin/service-areas" fields={[{ key: "name", label: "Area name" }, { key: "city", label: "City" }, { key: "district", label: "District" }, { key: "description", label: "Description" }]} />;
}
