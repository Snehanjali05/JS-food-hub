function Button({ children, loading, disabled }) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className={`w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-md
        shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2
        focus:ring-blue-500 focus:ring-offset-2 ${
          disabled || loading ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      {loading ? 'Loading...' : children}
    </button>
  );
}

export default Button;