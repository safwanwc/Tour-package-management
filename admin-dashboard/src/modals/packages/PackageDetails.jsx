export default function TourPackageModal({
  tourData = {},
  onClose = () => {},
}) {
  return (
    <div className="fixed inset-0 shadow bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl mx-4 overflow-auto max-h-[90vh]">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-2xl font-bold">{tourData.name}</h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-red-500 text-2xl"
          >
            &times;
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            {/* <h3 className="text-xl font-semibold">{tourData.name}</h3> */}
            <p className="text-sm text-gray-500">
              {tourData.city}, {tourData.country}
            </p>
          </div>

          {/* Image Gallery */}
          {tourData.images && tourData.images.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {tourData.images.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Tour ${i}`}
                  className="rounded-md h-40 object-cover w-full"
                />
              ))}
            </div>
          )}
          {/* Description */}
          <div>
            <h4 className="font-medium">Description</h4>
            <p className="text-gray-700 text-sm">
              {tourData.description || "No description available."}
            </p>
          </div>

          {/* Terms & Conditions */}
          {tourData.tnc && (
            <div>
              <h4 className="font-medium">Terms & Conditions</h4>
              <p className="text-gray-700 text-sm">{tourData.tnc}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
