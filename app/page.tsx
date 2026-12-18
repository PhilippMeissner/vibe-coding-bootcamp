import Welcome from "@/components/Welcome";
import ShimmerQuote from "@/components/ShimmerQuote";
import BootcampFooter from "@/components/BootcampFooter";
import EmojiRain from "@/components/EmojiRain";
import BackgroundToggle from "@/components/BackgroundToggle";

export default function Home() {
  const motto = process.env.NEXT_PUBLIC_MOTTO;

  return (
    <main className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {motto ? <ShimmerQuote text={motto} /> : <Welcome />}
        <BackgroundToggle />
      </div>

      <BootcampFooter />
      <EmojiRain />
    </main>
  );
}
