"use client";
import { useEffect, useRef, useState } from "react";
import { CATEGORY_TREE } from "@/config/categories";

const findPath = (nodes, target, trail = []) => {
  for (const node of nodes) {
    const label = node.label ?? node.value;
    const next = [...trail, label];
    if (node.value === target) return next;
    if (node.children) {
      const found = findPath(node.children, target, next);
      if (found) return found;
    }
  }
  return null;
};

const PickerLevel = ({ nodes, depth, value, onSelect }) => {
  const [openValue, setOpenValue] = useState(null);

  return (
    <ul className={depth > 0 ? "border-l border-gray-200 ml-3" : ""}>
      {nodes.map((node, idx) => {
        const label = node.label ?? node.value;
        const isOpen = openValue === node.value;
        const isSelected = value === node.value;
        const hasChildren = Array.isArray(node.children) && node.children.length > 0;

        return (
          <li key={`${depth}-${idx}-${node.value}`} className="my-0.5">
            <div
              className={`flex items-center justify-between gap-1 rounded-md pr-2 ${
                isSelected ? "bg-rose-50 text-rose-600 font-medium" : "hover:bg-gray-50"
              }`}
              style={{ paddingLeft: `${8 + depth * 12}px` }}
            >
              {/* Ila 3ndha children: click kat7ell/tsedd. Ila la: kat-selecti */}
              <button
                type="button"
                onClick={() =>
                  hasChildren
                    ? setOpenValue(isOpen ? null : node.value)
                    : onSelect(node.value)
                }
                className="flex-1 py-2 text-left text-sm whitespace-normal"
              >
                {label}
              </button>

              {hasChildren && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelect(node.value)}
                    className="rounded px-1.5 py-0.5 text-[11px] text-gray-500 hover:bg-gray-200 hover:text-black"
                  >
                    Choisir
                  </button>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={`Toggle ${label}`}
                    onClick={() => setOpenValue(isOpen ? null : node.value)}
                    className={`p-1 text-xs rounded ${
                      isOpen ? "text-rose-600" : "text-gray-500"
                    }`}
                  >
                    <span className={`inline-block transition ${isOpen ? "rotate-180" : ""}`}>
                      ▼
                    </span>
                  </button>
                </div>
              )}
            </div>

            {hasChildren && isOpen && (
              <PickerLevel
                nodes={node.children}
                depth={depth + 1}
                value={value}
                onSelect={onSelect}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
};

const CategoryPicker = ({ value, onChange, id = "category" }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (!containerRef.current?.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const path = value ? findPath(CATEGORY_TREE, value) : null;
  const displayText = path ? path.join(" / ") : value || "Choisir une catégorie";

  return (
    <div ref={containerRef} className="relative w-full min-w-0">
      <button
        id={id}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded border bg-white px-2.5 py-2 md:py-2.5 text-left text-sm outline-none transition ${
          open ? "border-black ring-1 ring-black" : "border-gray-500/40"
        }`}
      >
        <span className="truncate">{displayText}</span>
        <span aria-hidden="true" className={`text-xs shrink-0 transition ${open ? "rotate-180" : ""}`}>
          ▼
        </span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-full min-w-[280px] max-h-96 overflow-y-auto rounded-md border bg-white p-2 shadow-lg">
          <PickerLevel
            nodes={CATEGORY_TREE}
            depth={0}
            value={value}
            onSelect={(val) => {
              onChange(val);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
};

export default CategoryPicker;