import { CommerceShell } from "@/components/commerce/Shell";
import { OrderView } from "@/components/commerce/OrderView";
export const metadata = { title: "Your order", robots: { index: false } };
// /order/<id>. The static (Hostinger) build exports only /order/ and its .htaccess serves that page for every
// /order/<id>, so OrderView reads the id from the address when the route gives none.
export function generateStaticParams() { return [{ id: [] }]; }
export default async function OrderPage({ params }: { params: Promise<{ id?: string[] }> }) {
  const { id } = await params;
  return <CommerceShell step="Order"><OrderView id={id?.[0] ?? ""} /></CommerceShell>;
}
