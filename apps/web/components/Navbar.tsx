import SearchBar from "@/components/SearchBar";

export default function Navbar() {
  return (
    <header className="flex h-16 items-center gap-6 border-b border-gray-200 bg-white px-6">
      <div className="shrink-0 text-xl font-bold text-gray-900">
        FreeThingsToDo
      </div>

      <div className="w-full max-w-2xl">
        <SearchBar />
      </div>
    </header>
  );
}