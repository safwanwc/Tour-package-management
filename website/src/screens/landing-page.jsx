import React, { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { MapPin, Star, Phone, Mail, Globe, Menu, X } from "lucide-react";
import api from "../lib/axios";

const FALLBACK_IMAGE = "https://placehold.co/600x400";

export default function LandingPage() {
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [enquiryPackage, setEnquiryPackage] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    travelDate: "",
    travelers: "",
  });

  const [tourPackages, setTourPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  // New: Countries and Cities state
  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingCities, setLoadingCities] = useState(false);

  // For enquiry form feedback
  const [enquiryLoading, setEnquiryLoading] = useState(false);
  const [enquiryError, setEnquiryError] = useState(null);
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  // Fetch countries from API
  useEffect(() => {
    let isMounted = true;
    setLoadingCountries(true);
    api
      .get("/general/countries/")
      .then((res) => {
        if (isMounted) {
          setCountries(res?.data?.data || []);
          setLoadingCountries(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setCountries([]);
          setLoadingCountries(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch cities from API, pass country id as param if selectedCountry !== "all"
  useEffect(() => {
    let isMounted = true;
    setLoadingCities(true);
    let params = {};
    if (selectedCountry !== "all") {
      params.country = selectedCountry;
    }
    api
      .get("/general/cities/", { params })
      .then((res) => {
        if (isMounted) {
          setCities(res?.data?.data || []);
          setLoadingCities(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setCities([]);
          setLoadingCities(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [selectedCountry]);

  // Fetch packages from API, pass selectedCountry and selectedCity as params
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setFetchError(null);
    let params = {};
    if (selectedCity !== "all") {
      params.city = selectedCity;
    }
    api
      .get("/packages/schedules/", { params })
      .then((res) => {
        if (isMounted) {
          setTourPackages(res?.data?.data || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setFetchError("Failed to load packages.");
          setTourPackages([]);
          setLoading(false);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [selectedCountry, selectedCity]);

  // No longer filter packages on the client, just use the fetched list
  const filteredPackages = tourPackages;

  const handleEnquiry = (pkg) => {
    setEnquiryPackage(pkg);
    setEnquiryError(null);
    setEnquirySuccess(false);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setEnquiryLoading(true);
    setEnquiryError(null);
    setEnquirySuccess(false);

    const data = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      message: formData.message,
      country:
        enquiryPackage?.country || enquiryPackage?.tour_package?.country || "",
      package_schedule: enquiryPackage?.id, // This is the package's id (schedule id)
    };

    try {
      await api.post("/enquiries/create/", data);
      setEnquirySuccess(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "",
        travelDate: "",
        travelers: "",
      });
    } catch (err) {
      setEnquiryError(
        err?.response?.data?.detail ||
          "Failed to send enquiry. Please try again."
      );
    } finally {
      setEnquiryLoading(false);
    }
  };

  // Helper for anchor links
  const AnchorLink = ({ href, children, ...props }) => (
    <a href={href} {...props}>
      {children}
    </a>
  );

  // Helper for fallback image
  const getImageUrl = (pkg, tourPkg) => {
    const images =
      (pkg.images && pkg.images.length > 0
        ? pkg.images
        : tourPkg.images && tourPkg.images.length > 0
        ? tourPkg.images
        : []) || [];
    return images.length > 0 ? images[0] : FALLBACK_IMAGE;
  };

  // Helper for location string
  // Now, get city/country name from id
  const getLocationString = (cityId, countryId) => {
    let cityName = "";
    let countryName = "";

    if (cityId && cities.length > 0) {
      const cityObj = cities.find((c) => c.id === cityId);
      cityName = cityObj ? cityObj.name : cityId;
    } else if (typeof cityId === "string") {
      cityName = cityId;
    }

    if (countryId && countries.length > 0) {
      const countryObj = countries.find((c) => c.id === countryId);
      countryName = countryObj ? countryObj.name : countryId;
    } else if (typeof countryId === "string") {
      countryName = countryId;
    }

    if (cityName && countryName) return `${cityName}, ${countryName}`;
    if (cityName) return cityName;
    if (countryName) return countryName;
    return "Location not specified";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Globe className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-primary">
                TravelExplore
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <AnchorLink
                href="#destinations"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Destinations
              </AnchorLink>
              <AnchorLink
                href="#packages"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Packages
              </AnchorLink>
              <AnchorLink
                href="#about"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                About
              </AnchorLink>
              <AnchorLink
                href="#contact"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Contact
              </AnchorLink>
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t">
              <nav className="flex flex-col space-y-4">
                <AnchorLink
                  href="#destinations"
                  className="text-sm font-medium hover:text-primary transition-colors"
                >
                  Destinations
                </AnchorLink>
                <AnchorLink
                  href="#packages"
                  className="text-sm font-medium hover:text-primary transition-colors"
                >
                  Packages
                </AnchorLink>
                <AnchorLink
                  href="#about"
                  className="text-sm font-medium hover:text-primary transition-colors"
                >
                  About
                </AnchorLink>
                <AnchorLink
                  href="#contact"
                  className="text-sm font-medium hover:text-primary transition-colors"
                >
                  Contact
                </AnchorLink>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Discover Amazing Destinations
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
            Explore the world's most beautiful places with our carefully curated
            tour packages
          </p>
          <Button
            size="lg"
            className="bg-white text-blue-600 hover:bg-gray-100"
          >
            Start Your Journey
          </Button>
        </div>
      </section>

      {/* Filters Section */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
            <div className="w-full md:w-auto">
              <Label
                htmlFor="country-select"
                className="text-sm font-medium mb-2 block"
              >
                Select Country
              </Label>
              <Select
                value={selectedCountry}
                onValueChange={(value) => {
                  setSelectedCountry(value);
                  setSelectedCity("all"); // Reset city when country changes
                }}
                disabled={loadingCountries}
              >
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="All Countries" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  {countries.map((country) => (
                    <SelectItem key={country.id} value={country.id}>
                      {country.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-full md:w-auto">
              <Label
                htmlFor="city-select"
                className="text-sm font-medium mb-2 block"
              >
                Select City
              </Label>
              <Select
                value={selectedCity}
                onValueChange={setSelectedCity}
                disabled={loadingCities}
              >
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="All Cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  {cities.map((city) => (
                    <SelectItem key={city.id} value={city.id}>
                      {city.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              variant="outline"
              onClick={() => {
                setSelectedCountry("all");
                setSelectedCity("all");
              }}
              className="w-full md:w-auto mt-6 md:mt-6"
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </section>

      {/* Tour Packages Section */}
      <section id="packages" className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Featured Tour Packages
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose from our handpicked selection of amazing destinations
              around the world
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground">
                Loading packages...
              </p>
            </div>
          ) : fetchError ? (
            <div className="text-center py-12">
              <p className="text-lg text-red-500">{fetchError}</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPackages.map((pkg) => {
                  // pkg is a schedule object, with nested tour_package
                  const tourPkg = pkg.tour_package || {};
                  // Use images from schedule, fallback to tour_package images, fallback to placeholder
                  const imageUrl = getImageUrl(pkg, tourPkg);
                  // Use name/title from schedule or tour_package
                  const title = pkg.title || tourPkg.name || "Untitled";
                  // Use description from schedule or tour_package
                  const description =
                    pkg.description || tourPkg.description || "";
                  // Use tnc from tour_package if needed
                  // Use price/amount from schedule
                  const price = pkg.amount || "N/A";
                  // Use start_date/end_date from schedule
                  const duration =
                    pkg.start_date && pkg.end_date
                      ? `${pkg.start_date} - ${pkg.end_date}`
                      : "";
                  // Use city/country from schedule or tour_package
                  const cityId = pkg.city || pkg.tour_package?.city || "";
                  const countryId =
                    pkg.country || pkg.tour_package?.country || "";
                  // Compose location string using city/country id and lookup
                  const locationString = getLocationString(cityId, countryId);
                  // No rating in API, so just show a placeholder or skip
                  // No highlights in API, so skip
                  return (
                    <Card
                      key={pkg.id}
                      className="overflow-hidden hover:shadow-lg transition-shadow"
                    >
                      <div className="relative">
                        <img
                          src={imageUrl}
                          alt={title}
                          width={400}
                          height={300}
                          className="w-full h-48 object-cover"
                          onError={(e) => {
                            if (e.target.src !== FALLBACK_IMAGE) {
                              e.target.src = FALLBACK_IMAGE;
                            }
                          }}
                        />
                        <Badge className="absolute bg-white top-4 left-4 --bg-primary">
                          {duration}
                        </Badge>
                      </div>

                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <CardTitle className="text-xl">{title}</CardTitle>
                          {/* No rating in API, so skip or show nothing */}
                        </div>
                        <CardDescription className="flex items-center space-x-1">
                          <MapPin className="h-4 w-4" />
                          <span>{locationString}</span>
                        </CardDescription>
                      </CardHeader>

                      <CardContent>
                        <p className="text-muted-foreground mb-4">
                          {description}
                        </p>
                        {/* No highlights in API, so skip */}
                      </CardContent>

                      <CardFooter className="flex justify-between items-center">
                        <div className="text-2xl font-bold text-primary">
                          {price !== "N/A" ? `₹${price}` : "Contact for Price"}
                          <span className="text-sm font-normal text-muted-foreground">
                            {/* /person or /trip if needed */}
                          </span>
                        </div>

                        <Dialog>
                          <DialogTrigger asChild={false}>
                            <Button
                              onClick={() => {
                                handleEnquiry(pkg);
                              }}
                            >
                              Enquire Now
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[520px] bg-gradient-to-br from-white via-slate-50 to-slate-100 rounded-2xl shadow-2xl border border-slate-200 p-0 overflow-hidden">
                            <div className="bg-primary/90 px-6 py-4 flex items-center gap-3">
                              <div className="rounded-full bg-white/80 p-2 shadow">
                                <MapPin className="h-6 w-6 text-primary" />
                              </div>
                              <div className="">
                                <DialogTitle className="text-lg sm:text-xl font-bold --text-white tracking-tight">
                                  Enquire About:{" "}
                                  <span className="text-primary-foreground">
                                    {title}
                                  </span>
                                </DialogTitle>
                                <div className="text-xs text-primary-foreground/80 mt-1">
                                  Let us help you plan your perfect trip!
                                </div>
                              </div>
                            </div>
                            <form
                              onSubmit={handleFormSubmit}
                              className="space-y-6 px-6 py-6"
                            >
                              {enquirySuccess ? (
                                <div className="text-green-600 text-center font-semibold py-4">
                                  Thank you for your enquiry! We will contact
                                  you soon.
                                </div>
                              ) : (
                                <>
                                  {enquiryError && (
                                    <div className="text-red-600 text-center font-semibold py-2">
                                      {enquiryError}
                                    </div>
                                  )}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div>
                                      <Label
                                        htmlFor="name"
                                        className="text-slate-700 font-medium"
                                      >
                                        Full Name{" "}
                                        <span className="text-red-500">*</span>
                                      </Label>
                                      <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) =>
                                          setFormData({
                                            ...formData,
                                            name: e.target.value,
                                          })
                                        }
                                        required
                                        className="mt-1 bg-white border-slate-300 focus:border-primary focus:ring-primary/30"
                                        placeholder="Your full name"
                                        disabled={enquiryLoading}
                                      />
                                    </div>
                                    <div>
                                      <Label
                                        htmlFor="phone"
                                        className="text-slate-700 font-medium"
                                      >
                                        Phone Number{" "}
                                        <span className="text-red-500">*</span>
                                      </Label>
                                      <Input
                                        id="phone"
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) =>
                                          setFormData({
                                            ...formData,
                                            phone: e.target.value,
                                          })
                                        }
                                        required
                                        className="mt-1 bg-white border-slate-300 focus:border-primary focus:ring-primary/30"
                                        placeholder="e.g. +91 9876543210"
                                        disabled={enquiryLoading}
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <Label
                                      htmlFor="email"
                                      className="text-slate-700 font-medium"
                                    >
                                      Email{" "}
                                      <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                      id="email"
                                      type="email"
                                      value={formData.email}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          email: e.target.value,
                                        })
                                      }
                                      required
                                      className="mt-1 bg-white border-slate-300 focus:border-primary focus:ring-primary/30"
                                      placeholder="you@email.com"
                                      disabled={enquiryLoading}
                                    />
                                  </div>

                                  <div>
                                    <Label
                                      htmlFor="message"
                                      className="text-slate-700 font-medium"
                                    >
                                      Message
                                    </Label>
                                    <Textarea
                                      id="message"
                                      placeholder="Tell us about your travel preferences, special requirements, or any questions..."
                                      value={formData.message}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          message: e.target.value,
                                        })
                                      }
                                      rows={4}
                                      className="mt-1 bg-white border-slate-300 focus:border-primary focus:ring-primary/30"
                                      disabled={enquiryLoading}
                                    />
                                  </div>

                                  <div className="flex justify-end gap-3 pt-2">
                                    <DialogTrigger asChild>
                                      <Button
                                        type="button"
                                        variant="outline"
                                        className="rounded-full border-slate-300 hover:bg-slate-100 text-slate-700"
                                        disabled={enquiryLoading}
                                      >
                                        Cancel
                                      </Button>
                                    </DialogTrigger>
                                    <Button
                                      type="submit"
                                      className="rounded-full bg-gradient-to-r from-primary to-primary/80 shadow-lg px-6 font-semibold tracking-wide"
                                      disabled={enquiryLoading}
                                    >
                                      {enquiryLoading
                                        ? "Sending..."
                                        : "Send Enquiry"}
                                    </Button>
                                  </div>
                                </>
                              )}
                            </form>
                          </DialogContent>
                        </Dialog>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>

              {filteredPackages.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-lg text-muted-foreground">
                    No tour packages found for the selected filters. Please try
                    different criteria.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Globe className="h-8 w-8 text-primary" />
                <span className="text-2xl font-bold">TravelExplore</span>
              </div>
              <p className="text-gray-400">
                Your trusted partner for unforgettable travel experiences around
                the world.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li>
                  <AnchorLink
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    About Us
                  </AnchorLink>
                </li>
                <li>
                  <AnchorLink
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Destinations
                  </AnchorLink>
                </li>
                <li>
                  <AnchorLink
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Tour Packages
                  </AnchorLink>
                </li>
                <li>
                  <AnchorLink
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Contact
                  </AnchorLink>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li>
                  <AnchorLink
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Help Center
                  </AnchorLink>
                </li>
                <li>
                  <AnchorLink
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Terms & Conditions
                  </AnchorLink>
                </li>
                <li>
                  <AnchorLink
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </AnchorLink>
                </li>
                <li>
                  <AnchorLink
                    href="#"
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    Cancellation Policy
                  </AnchorLink>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4" />
                  <span className="text-gray-400">+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4" />
                  <span className="text-gray-400">info@travelexplore.com</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400">
              &copy; {new Date().getFullYear()} TravelExplore. All rights
              reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
