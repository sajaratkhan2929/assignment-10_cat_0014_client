import Manage from "@/components/Manage";

export default function Page() {
  return <Manage title="Waste categories" url="/admin/waste-categories" fields={[{ key: "name", label: "Name" }, { key: "description", label: "Description" }, { key: "imageUrl", label: "Category image", type: "image" }, { key: "examples", label: "Examples (comma separated)", type: "list" }, { key: "pricePerKg", label: "Price per kg", type: "number" }]} />;
}
