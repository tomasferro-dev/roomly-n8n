import { redirect } from "next/navigation";

/** La demo ahora vive en la landing; /demo queda para los links que ya circulan. */
export default function DemoPage() {
  redirect("/#probar");
}
