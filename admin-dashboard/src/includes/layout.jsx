import React, { Fragment, useEffect, useState } from "react";
import {
  User,
  LogOut,
  Mail,
  Menu,
  X,
  Home,
  Package,
  Calendar,
  Users,
  MessageCircle,
} from "lucide-react";
import { Outlet, NavLink } from "react-router-dom";
import { Helmet, HelmetProvider } from "react-helmet-async";
import useAuthStore from "../store/useAuthStore";

function Layout() {
  const [MyclassName, setMyClass] = useState("");
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { logout, name, email, username } = useAuthStore();

  // Add route paths for navigation items
  const navigationItems = [
    { name: "Dashboard", icon: Home, path: "/dashboard" },
    { name: "Packages", icon: Package, path: "/packages" },
    { name: "Package Schedules", icon: Calendar, path: "/package-schedules" },
    { name: "Destinations", icon: Users, path: "/destinations" },
    { name: "Enquiries", icon: MessageCircle, path: "/enquiries" },
  ];

  const adminProfile = {
    name: name || username || "----",
    email: email || "----",
  };

  const handleLogout = () => {
    logout();
    setShowProfileModal(false);
  };

  return (
    <Fragment>
      <HelmetProvider>
        <Helmet
          htmlAttributes={{
            lang: "en",
            dir: "ltr",
            "data-menu-styles": "dark",
            class: "light",
            "data-nav-layout": "vertical",
            "data-header-styles": "light",
            "data-vertical-style": "overlay",
            loader: "disable",
            "data-icon-text": MyclassName,
          }}
        />
        <div className="bg-gray-50 h-[100vh]">
          {/* Header */}
          <header className="bg-white shadow-sm border-b">
            <div className="flex items-center justify-between px-6 py-4">
              {/* Mobile menu button */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
              >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

              {/* Logo */}
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900">
                  Tour Package Management
                </h1>
              </div>

              {/* Profile Icon */}
              <div className="relative">
                <button
                  onClick={() => setShowProfileModal(!showProfileModal)}
                  className="flex items-center justify-center w-10 h-10 bg-blue text-white rounded-full cursor-pointer bg-blue-900 transition-colors"
                >
                  <User size={20} />
                </button>

                {/* Profile Modal */}
                {showProfileModal && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border z-50">
                    <div className="p-6">
                      <div className="flex items-center mb-4">
                        <div className="w-12 h-12 bg-blue-900 rounded-full flex items-center justify-center mr-4">
                          <User className="text-white" size={24} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {adminProfile.name}
                          </h3>
                          {/* <div className="flex items-center text-gray-600 text-sm mt-1">
                            <Mail size={14} className="mr-1" />
                            {adminProfile.email}
                          </div> */}
                        </div>
                      </div>

                      <div className="border-t pt-4">
                        <button
                          onClick={handleLogout}
                          className="flex items-center w-full px-3 py-2 text-left text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <LogOut size={16} className="mr-2" />
                          Logout
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="flex">
            {/* Sidebar */}
            <aside
              className={`${
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
              } md:translate-x-0 fixed md:static inset-y-0 left-0 z-40 w-64 bg-white shadow-sm border-r transition-transform duration-300 ease-in-out h-[calc(100vh-72px)]`}
            >
              <nav className="mt-8 px-4">
                <ul className="space-y-2">
                  {navigationItems.map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <li key={item.name}>
                        <NavLink
                          to={item.path}
                          className={({ isActive }) =>
                            `w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
                              isActive
                                ? "bg-blue-50 text-blue-900 border-r-2 border-blue-900 font-semibold shadow"
                                : "text-gray-700 hover:bg-gray-50"
                            }`
                          }
                          onClick={() => setSidebarOpen(false)}
                          end
                        >
                          <IconComponent size={20} className="mr-3" />
                          {item.name}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 p-6 h-[calc(100vh-72px)] overflow-scroll">
              <Outlet />
            </main>
          </div>

          {/* Mobile sidebar overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
              onClick={() => setSidebarOpen(false)}
            ></div>
          )}

          {/* Click outside to close profile modal */}
          {showProfileModal && (
            <div
              className="fixed inset-0 z-40"
              onClick={() => setShowProfileModal(false)}
            ></div>
          )}
        </div>
      </HelmetProvider>
    </Fragment>
  );
}

export default Layout;
