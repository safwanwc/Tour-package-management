import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import useAuthStore from "../store/useAuthStore";
import { useNavigate } from "react-router-dom";
import useLogin from "../api/use-login";

export default function Login() {
  const navigate = useNavigate();
  const { setLogin } = useAuthStore();

  const { mutate, isPending } = useLogin(({ data }) => {
    setLogin({
      name: data?.name,
      username: data?.username,
      access_token: data?.token?.access_token,
      refresh_token: data?.token?.refresh_token,
    });
    navigate("/");
  });

  const [formData, setFormData] = useState({
    username: "admin",
    password: "admin",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError("");
  };

  const handleSubmit = () => {
    mutate(formData);

    // setTimeout(() => {
    //   if (formData.username === "admin" && formData.password === "admin") {
    // setIsVerified(true); // Set is_verified to true on successful login
    // navigate("/");
    //   } else {
    //     setError("Invalid credentials");
    //   }
    //   setIsLoading(false);
    // }, 800);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white shadow-sm border rounded-lg p-6">
          <h1 className="text-xl font-semibold text-gray-900 text-center mb-6">
            Admin Login
          </h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded text-sm mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Username
              </label>
              <input
                name="username"
                type="text"
                value={formData.username}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter username"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className=" absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isPending}
              className="w-full bg-blue-900 disabled:bg-gray-400 text-white py-2 px-4 rounded font-medium transition-colors"
            >
              {isPending ? "Signing in..." : "Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
