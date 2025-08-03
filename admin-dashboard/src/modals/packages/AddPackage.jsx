import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  X,
  MapPin,
  FileText,
  AlertCircle,
  Plus,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";
import useGetCities from "../../api/general/use-get-cities";
import useCreateTourPackage from "../../api/packages/use-create-tour-package";
import useGetCountries from "../../api/general/use-get-countries";

const AddPackage = ({ closeModal = () => {} }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [images, setImages] = useState([]); // Array of File objects
  const [imagePreviews, setImagePreviews] = useState([]); // Array of preview URLs

  // Validation schema
  const validationSchema = Yup.object({
    name: Yup.string()
      .max(255, "Package name must be 255 characters or less")
      .required("Package name is required"),
    description: Yup.string().required("Description is required"),
    tnc: Yup.string().nullable(),
    city_instance: Yup.string().required("City selection is required"),
    // No validation for images here, but you can add if needed
  });

  // Handle image file input change
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    // Filter out non-image files
    const validFiles = files.filter((file) => file.type.startsWith("image/"));
    setImages((prev) => [...prev, ...validFiles]);

    // Generate previews
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
    // Reset input value so same file can be selected again if needed
    e.target.value = "";
  };

  // Remove image by index
  const handleRemoveImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const { mutate } = useCreateTourPackage(closeModal);

  // Formik hook
  const formik = useFormik({
    initialValues: {
      name: "",
      description: "",
      tnc: "",
      city_instance: "",
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      setIsSubmitting(true);

      try {
        // Prepare form data for file upload
        const formData = new FormData();
        formData.append("name", values.name);
        formData.append("description", values.description);
        formData.append("tnc", values.tnc);
        formData.append("city_instance", values.city_instance);
        images.forEach((file, idx) => {
          formData.append("images", file); // backend should accept multiple files under "images"
        });

        mutate(formData);
        // Reset form and close modal
        // resetForm();
        // closeModal();

        // Show success message (you can replace with your notification system)
        // alert("Tour package created successfully!");
      } catch (error) {
        // alert("Error creating tour package. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const { data: { data: countries = [] } = {} } = useGetCountries({});
  const { data: { data = [] } = {} } = useGetCities({
    country: formik.values.country || "",
  });

  const handleClose = () => {
    closeModal();
    formik.resetForm();
    setImages([]);
    setImagePreviews([]);
  };

  const getFieldError = (fieldName) => {
    return formik.touched[fieldName] && formik.errors[fieldName];
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-50 bg-black/30 backdrop-blur-sm">
      {/* Modal Container */}
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              Create New Tour Package
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            type="button"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <form
            onSubmit={formik.handleSubmit}
            className="space-y-6"
            encType="multipart/form-data"
          >
            {/* Package Name */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Package Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter package name"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all duration-200 ${
                  getFieldError("name")
                    ? "border-red-300 bg-red-50"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              />
              {getFieldError("name") && (
                <div className="flex items-center gap-2 mt-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {formik.errors.name}
                </div>
              )}
            </div>

            {/* City Selection */}
            <div>
              <label
                htmlFor="country"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Country
              </label>
              <select
                id="country"
                name="country"
                value={formik.values.country}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all duration-200`}
              >
                <option value="">Select a country</option>
                {countries.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="city_instance"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                City *
              </label>
              <select
                disabled={!formik.values.country}
                id="city_instance"
                name="city_instance"
                value={formik.values.city_instance}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all duration-200 ${
                  getFieldError("city_instance")
                    ? "border-red-300 bg-red-50"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              >
                <option value="">Select a city</option>
                {data.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.title}
                  </option>
                ))}
              </select>
              {getFieldError("city_instance") && (
                <div className="flex items-center gap-2 mt-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {formik.errors.city_instance}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                rows={4}
                placeholder="Describe the tour package, attractions, activities, and highlights..."
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-transparent transition-all duration-200 resize-vertical ${
                  getFieldError("description")
                    ? "border-red-300 bg-red-50"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              />
              {getFieldError("description") && (
                <div className="flex items-center gap-2 mt-2 text-red-600 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {formik.errors.description}
                </div>
              )}
            </div>

            {/* Multiple Image Upload */}
            <div>
              <label
                htmlFor="images"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Package Images
                <span className="text-gray-500 text-xs ml-1">
                  (You can select multiple images)
                </span>
              </label>
              <div className="flex flex-col gap-2">
                <input
                  id="images"
                  name="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {imagePreviews.length > 0 && (
                  <div className="flex flex-wrap gap-3 mt-2">
                    {imagePreviews.map((src, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={src}
                          alt={`Preview ${idx + 1}`}
                          className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute -top-2 -right-2 bg-white border border-gray-300 rounded-full p-1 shadow hover:bg-red-100 transition-colors"
                          title="Remove image"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Terms and Conditions */}
            <div>
              <label
                htmlFor="tnc"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Terms and Conditions
                <span className="text-gray-500 text-xs ml-1">(Optional)</span>
              </label>
              <textarea
                id="tnc"
                name="tnc"
                value={formik.values.tnc}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                rows={4}
                placeholder="Enter terms and conditions for this tour package..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-700 focus:border-transparent transition-all duration-200 resize-vertical hover:border-gray-400"
              />
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors duration-200"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !formik.isValid}
                className="px-6 py-3 bg-blue-900 text-white rounded-lg font-medium hover:bg-blue-900 disabled:bg-blue-300 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 min-w-[140px] justify-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Create Package
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddPackage;
