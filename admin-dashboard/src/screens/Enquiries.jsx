import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import ReactPaginate from "react-paginate";
import { ChevronLeft, ChevronRight } from "lucide-react";
import useDebounce from "../hooks/useDebounce";
import useGetEnquiries from "../api/enquiries/use-get-enquiries";

export default function Enquiries() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 10;

  // Debounced search term
  const debouncedSearchTerm = useDebounce(searchTerm, 400);

  // Fetch enquiries from API, passing debouncedSearchTerm as q and page for pagination
  const {
    data: { data: enquiries = [], pagination = {} } = {},
    isLoading,
    isError,
    refetch,
  } = useGetEnquiries({
    q: debouncedSearchTerm,
    page: currentPage,
    page_size: itemsPerPage,
  });

  // Use pagination info from API response
  const totalPages = pagination.total_pages || 1;
  const totalCount = pagination.count || enquiries.length;
  const startIndex =
    totalCount === 0 ? 0 : (pagination.current_page - 1) * itemsPerPage + 1;
  const endIndex =
    totalCount === 0
      ? 0
      : Math.min(pagination.current_page * itemsPerPage, totalCount);

  // Use the API's paginated data directly
  const currentEnquiries = enquiries;

  // Reset to first page when debounced search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm]);

  const handlePageChange = (selectedItem) => {
    setCurrentPage(selectedItem.selected + 1);
  };

  const truncateText = (text, maxLength) => {
    if (!text) return "-";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Enquiries</h1>
          <p className="text-gray-600">Manage your customer enquiries</p>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            {/* Search */}
            <div className="flex w-full sm:w-auto flex-1 gap-2">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search enquiries..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Phone
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Email
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Message
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-400">
                      Loading enquiries...
                    </td>
                  </tr>
                ) : isError ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-red-500">
                      Failed to load enquiries.
                    </td>
                  </tr>
                ) : currentEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-400">
                      No enquiries found
                      <div className="text-sm text-gray-500 mt-2">
                        {debouncedSearchTerm
                          ? "Try adjusting your search terms"
                          : "No enquiries have been received yet."}
                      </div>
                    </td>
                  </tr>
                ) : (
                  currentEnquiries.map((enquiry) => (
                    <tr
                      key={enquiry.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="font-medium text-gray-900">
                          {enquiry.name || "-"}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-gray-600 max-w-xs">
                          {enquiry.phone || "-"}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-gray-600 max-w-xs">
                          {enquiry.email || "-"}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-gray-600 max-w-xs">
                          {truncateText(enquiry.message, 60)}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-gray-600 max-w-xs">
                          {enquiry.date
                            ? new Date(enquiry.date).toLocaleString()
                            : "-"}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-600">
              Showing {startIndex} to {endIndex} of {totalCount} enquiries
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
