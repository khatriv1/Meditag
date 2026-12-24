import React from "react";

const Footer = () => {
  return (
    <footer className="bg-primary text-white text-center p-4 mt-auto">
      <p className="text-xs text-gray-400">
        &copy; {new Date().getFullYear()} MedSnap. For informational purposes only — not a
        substitute for professional medical advice.
      </p>
    </footer>
  );
};

export default Footer;
