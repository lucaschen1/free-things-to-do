export default function SearchBar() {
  return (
    <div className="flex w-full items-center rounded-lg border border-gray-300 bg-white px-4 py-2 shadow-sm">
      <span className="mr-3 text-gray-400">⌕</span>

      <input
        type="text"
        placeholder="Search..."
        className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
      />
    </div>
  );
}