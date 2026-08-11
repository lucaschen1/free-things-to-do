import Navbar from "@/components/Navbar";
import Map from "@/components/map/Map";
import EventSidebar from "@/components/events/EventSidebar";

export default function Home() {
  return (
    <main className="flex h-screen flex-col overflow-hidden bg-gray-100">
      <Navbar />

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1fr_340px]">
        <div className="relative min-h-0">
          <Map />
        </div>

        <EventSidebar />
      </div>
    </main>
  );
}