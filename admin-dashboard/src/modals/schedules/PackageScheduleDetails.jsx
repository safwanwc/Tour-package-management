export default function PackageScheduleDetails({
  tourData = {},
  onClose = () => {},
}) {
  // Helper to format date as e.g. Nov 9, 2012
  const formatDate = (dateStr) => {
    if (!dateStr) return "----";
    const date = new Date(dateStr);
    if (isNaN(date)) return dateStr;
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="fixed inset-0 shadow bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl mx-4 overflow-auto max-h-[90vh]">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-2xl font-bold">
            {tourData.title || "Package Schedule Details"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-red-500 text-2xl"
          >
            &times;
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Dates and Amount */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="text-gray-500 text-sm">Date:</span>{" "}
              <span className="font-medium text-gray-900">
                {formatDate(tourData.start_date)} to{" "}
                {formatDate(tourData.end_date)}
              </span>
            </div>
            <div>
              <span className="text-gray-500 text-sm">Amount:</span>{" "}
              <span className="font-semibold text-blue-900 text-lg">
                {typeof tourData.amount === "number" ||
                typeof tourData.amount === "string"
                  ? `INR ${Number(tourData.amount).toLocaleString()}`
                  : "-"}
              </span>
            </div>
          </div>

          {/* Image Gallery */}
          {tourData.images && tourData.images.length > 0 && (
            <div>
              <h4 className="font-medium mb-2">Images</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {tourData.images.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`Schedule Image ${i + 1}`}
                    className="rounded-md h-40 object-cover w-full"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <h4 className="font-medium">Description</h4>
            <p className="text-gray-700 text-sm">
              {tourData.description || "No description available."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
