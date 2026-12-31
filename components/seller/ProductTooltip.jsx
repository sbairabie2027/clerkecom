import React from "react";

const ProductTooltip = ({ show, content, position }) => {
  if (!show) return null;

  return (
    <div 
      className="fixed z-50 bg-gray-900 text-white text-xs rounded px-2 py-1 pointer-events-none transition-opacity duration-200"
      style={{
        left: `${position.x}px`,
        top: `${position.y - 30}px`,
        opacity: show ? 1 : 0
      }}
    >
      {content}
    </div>
  );
};

export default ProductTooltip;
