import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Get email from navigation state
  const email = location.state?.email || "unknown";

  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  // Handle OTP submission
  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Display server-provided error messages, including OTP attempt lockout/countdown
        setError(data.errors ? data.errors.join(", ") : "Verification failed");
      } else {
        // Assuming the server returns a success message.
        const successMessage =
          data.message || "Email verified successfully! Redirecting to login...";

        setMessage(successMessage);
        
        // Redirect to login after a short delay
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      console.error("Verification fetch error:", err);
      setError("Failed to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handle resend OTP
  const handleResendOtp = async () => {
    if (email === "unknown") {
      setError("Email unknown. Please register again.");
      return;
    }

    setError("");
    setMessage("");
    setResending(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Display server-provided error messages (e.g., rate limit)
        setError(data.errors ? data.errors.join(", ") : "Failed to resend OTP");
      } else {
        setMessage(data.message || "OTP resent successfully! Please check your email.");
      }
    } catch (err) {
      console.error("Resend OTP fetch error:", err);
      setError("Something went wrong while resending OTP.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 font-sans">
      <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md border border-gray-100 transform hover:shadow-3xl transition duration-300 ease-in-out">
        
        <div className="text-center mb-6">
          <h2 className="text-3xl font-extrabold text-blue-700 mb-2">
            Confirm Account
          </h2>
          <p className="text-gray-500">
            Enter the 6-digit OTP to verify your email address.
          </p>
        </div>

        <p className="text-sm text-center mb-6 text-gray-700 p-3 bg-blue-50 rounded-lg border border-blue-200">
          Code sent to:{" "}
          <span className="font-semibold text-blue-900">{email}</span>
        </p>

        <form onSubmit={handleVerify}>
          <div className="mb-6">
            <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
              6-Digit OTP
            </label>
            <input
              id="otp"
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              required
              inputMode="numeric"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-center text-xl tracking-widest focus:ring-4 focus:ring-blue-200 focus:border-blue-500 outline-none transition duration-150"
              placeholder="000000"
            />
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                <span className="block sm:inline">{error}</span>
            </div>
          )}
          
          {message && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg relative mb-4" role="alert">
                <span className="block sm:inline">{message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-blue-600 text-white font-semibold py-3 rounded-xl shadow-lg transition duration-200 ease-in-out transform hover:scale-[1.01] hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 ${
              loading ? "opacity-60 cursor-not-allowed" : "shadow-blue-500/50"
            }`}
          >
            {loading ? "Verifying..." : "Verify and Continue"}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-500 mb-2">Didn't receive the code?</p>
          <button
            onClick={handleResendOtp}
            disabled={resending}
            className={`text-sm font-medium transition duration-200 ${
              resending
                ? "text-gray-400 cursor-not-allowed"
                : "text-blue-600 hover:text-blue-800 hover:underline"
            }`}
          >
            {resending ? "Resending OTP..." : "Resend OTP"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;

