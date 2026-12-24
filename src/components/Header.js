import React from "react";

const Header = () => {
  return (
    <header className="bg-primary text-white p-6">
      <div className="container mx-auto flex flex-col items-center">
        <h1 className="text-3xl font-bold mb-1">MedSnap</h1>
        <p className="text-sm font-light text-gray-300 text-center max-w-xl">
          Quick and secure access to medical records via QR codes, with AI-powered health
          assistance.
        </p>
      </div>
    </header>
  );
};

export default Header;
