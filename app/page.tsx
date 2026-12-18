import RetroRoom from "@/components/RetroRoom";

export default function Home() {
  const motto = process.env.NEXT_PUBLIC_MOTTO;
  const name = process.env.NEXT_PUBLIC_NAME || "Jan Schulten";
  const adresse = process.env.NEXT_PUBLIC_ADRESSE;

  return <RetroRoom motto={motto} name={name} adresse={adresse} />;
}
