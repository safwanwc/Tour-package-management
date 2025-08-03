import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import useTourPackages from "../api/packages/use-tour-packages";
import ReactPaginate from "react-paginate";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AddPackage from "../modals/packages/AddPackage";
import useDebounce from "../hooks/useDebounce";
import TourPackageModal from "../modals/packages/PackageDetails";
import DeleteModal from "../modals/DeleteModal";
import useDeleteTourPackage from "../api/packages/use-delete-tour-package";
import useGetCountries from "../api/general/use-get-countries";
import useGetCities from "../api/general/use-get-cities";

export default function Packages() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const itemsPerPage = 10;

  // Debounced search term
  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  const { mutate: deleteMutation } = useDeleteTourPackage();

  // Fetch countries for dropdown
  const { data: { data: countries = [] } = {} } = useGetCountries({});

  // Fetch cities filtered by selectedCountry
  const { data: { data: cities = [] } = {} } = useGetCities({
    country: selectedCountry || undefined,
  });

  // Reset to first page when debounced search term, country, or city changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, selectedCountry, selectedCity]);

  // If country changes, reset city selection
  useEffect(() => {
    setSelectedCity("");
  }, [selectedCountry]);

  // Fetch packages from API, passing debouncedSearchTerm as q and page for pagination
  const { data: { data: packages = [], pagination = {} } = {}, refetch } =
    useTourPackages({
      q: debouncedSearchTerm,
      country: selectedCountry || undefined,
      city: selectedCity || undefined,
      page: currentPage,
      page_size: itemsPerPage,
    });

  // Use pagination info from API response
  const totalPages = pagination.total_pages || 1;
  const totalCount = pagination.count || packages.length;
  const startIndex =
    totalCount === 0 ? 0 : (pagination.current_page - 1) * itemsPerPage + 1;
  const endIndex =
    totalCount === 0
      ? 0
      : Math.min(pagination.current_page * itemsPerPage, totalCount);

  // Use the API's paginated data directly
  const currentPackages = packages;

  const handlePageChange = (selectedItem) => {
    setCurrentPage(selectedItem.selected + 1);
  };

  const truncateText = (text, maxLength) => {
    if (!text) return "-";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Delete handler (simulate API call)
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      deleteMutation(deleteTarget.id);
      setDeleteTarget(null);
      setIsDeleting(false);
      if (typeof refetch === "function") refetch();
    } catch (err) {
      setIsDeleting(false);
      // Optionally show error
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Tour Packages
          </h1>
          <p className="text-gray-600">
            Manage your tour packages and destinations
          </p>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            {/* Search and Filters */}
            <div className="flex w-full sm:w-auto flex-1 gap-2">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search packages, cities, or countries..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              {/* Country Dropdown */}
              <div className="min-w-[180px]">
                <select
                  value={selectedCountry}
                  onChange={(e) => {
                    setSelectedCountry(e.target.value);
                    // Remove city selection when country is selected/changed
                    setSelectedCity("");
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-700"
                >
                  <option value="">All Countries</option>
                  {countries.map((country) => (
                    <option
                      key={country.id || country.code || country.name}
                      value={country.id || country.code || country.name}
                    >
                      {country.name || country.title || country.code}
                    </option>
                  ))}
                </select>
              </div>
              {/* City Dropdown */}
              <div className="min-w-[180px]">
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-700"
                  disabled={!selectedCountry}
                >
                  <option value="">All Cities</option>
                  {cities.map((city) => (
                    <option
                      key={city.id || city.name}
                      value={city.id || city.name}
                    >
                      {city.title || city.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Add Package Button */}
            <button
              className="flex cursor-pointer items-center px-4 py-2 bg-blue-900 text-white rounded-lg transition-colors"
              onClick={() => setShowAddModal(true)}
            >
              <Plus size={20} className="mr-2" />
              Add Package
            </button>
          </div>
        </div>

        {/* Add Package Modal */}
        {showAddModal && (
          <AddPackage closeModal={() => setShowAddModal(false)} />
        )}
        {selectedPackage && (
          <TourPackageModal
            tourData={selectedPackage}
            onClose={() => setSelectedPackage(null)}
          />
        )}

        {/* Delete Modal */}
        {deleteTarget && (
          <DeleteModal
            title="Delete Package"
            description={`Are you sure you want to delete the package "${deleteTarget.name}"? This action cannot be undone.`}
            onDelete={handleDelete}
            onClose={() => setDeleteTarget(null)}
            isLoading={isDeleting}
          />
        )}

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Package Name
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Description
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Location
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Terms & Conditions
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {currentPackages.map((pkg) => (
                  <tr
                    key={pkg.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="font-medium text-gray-900">
                        {pkg.name}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-gray-600 max-w-xs">
                        {truncateText(pkg.description, 80)}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-gray-900">{pkg.city}</div>
                      <div className="text-sm text-gray-500">{pkg.country}</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-gray-600 max-w-xs">
                        {pkg.tnc ? truncateText(pkg.tnc, 60) : "-"}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                          onClick={() => setSelectedPackage(pkg)}
                        >
                          <Eye size={16} />
                        </button>
                        {/* <button
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Edit Package"
                        >
                          <Edit size={16} />
                        </button> */}
                        <button
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Package"
                          onClick={() => setDeleteTarget(pkg)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {currentPackages.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-2">No packages found</div>
              <div className="text-sm text-gray-500">
                {debouncedSearchTerm || selectedCountry || selectedCity
                  ? "Try adjusting your search terms or filters"
                  : "Create your first package to get started"}
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-600">
              Showing {startIndex} to {endIndex} of {totalCount} packages
            </div>
            <ReactPaginate
              previousLabel={
                <span className="flex items-center">
                  <ChevronLeft size={16} className="mr-1" />
                  Previous
                </span>
              }
              nextLabel={
                <span className="flex items-center">
                  Next
                  <ChevronRight size={16} className="ml-1" />
                </span>
              }
              breakLabel="..."
              breakClassName="px-2"
              pageCount={totalPages}
              forcePage={currentPage - 1}
              marginPagesDisplayed={1}
              pageRangeDisplayed={3}
              onPageChange={handlePageChange}
              containerClassName="flex items-center space-x-1"
              pageClassName=""
              pageLinkClassName="px-3 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50"
              previousClassName=""
              previousLinkClassName="px-3 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50"
              nextClassName=""
              nextLinkClassName="px-3 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-50"
              activeClassName=""
              activeLinkClassName="bg-blue-600 text-white border-blue-600"
              disabledClassName="opacity-50 cursor-not-allowed"
              renderOnZeroPageCount={null}
            />
          </div>
        )}
      </div>
    </div>
  );
}
