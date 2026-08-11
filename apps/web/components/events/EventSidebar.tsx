const exampleEvents = [
  {
    id: 1,
    title: "Free Outdoor Concert",
    date: "Saturday",
    time: "7:00 PM",
    location: "Piedmont Park",
  },
  {
    id: 2,
    title: "Community Art Market",
    date: "Sunday",
    time: "11:00 AM",
    location: "Old Fourth Ward",
  },
  {
    id: 3,
    title: "Free Museum Day",
    date: "Tuesday",
    time: "10:00 AM",
    location: "Downtown Atlanta",
  },
];

export default function EventSidebar() {
  return (
    <aside className="hidden h-full overflow-y-auto border-l border-gray-200 bg-white p-5 lg:block">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Free This Week
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Upcoming free events around Atlanta
        </p>
      </div>

      <div className="space-y-4">
        {exampleEvents.map((event) => (
          <button
            key={event.id}
            className="w-full rounded-lg border border-gray-200 p-4 text-left transition hover:border-gray-300 hover:shadow-sm"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
              {event.date} · {event.time}
            </p>

            <h3 className="mt-1 font-semibold text-gray-900">
              {event.title}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {event.location}
            </p>

            <span className="mt-3 inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
              Free
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}