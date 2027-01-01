"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORY_TREE, categoryToSlug } from "@/config/categories";

const hrefOf = (node) => `/all-products/${categoryToSlug(node.value)}`;

const Level = ({ nodes, depth, pathname }) => {
  // category wa7da m7loula f kol niveau
  const [openValue, setOpenValue] = useState(null);

  return (
    <ul className={depth === 0 ? "md:flex md:flex-wrap md:items-center md:gap-2" : ""}>
      {nodes.map((node) => {
        const label = node.label ?? node.value;
        const open = openValue === node.value;
        const row = `flex w-full items-center justify-between py-3 pr-4 text-left ${
          depth === 0 ? "text-base" : "text-sm"
        }`;
        const indent = { paddingLeft: `${16 + depth * 16}px` };

        return (
          <li key={node.value} className={depth === 0 ? "md:relative" : ""}>
            {node.children ? (
              <>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenValue(open ? null : node.value)}
                  style={indent}
                  className={`${row} border-2 rounded-md ${
                    open ? "border-black text-rose-500" : "border-transparent"
                  }`}
                >
                  {label}
                  <span aria-hidden="true" className={`text-xs transition ${open ? "rotate-180" : ""}`}>
                    ▼
                  </span>
                </button>
                {open && (
                  <div
                    className={
                      depth === 0
                        ? "md:absolute md:left-0 md:top-full md:z-20 md:mt-1 md:w-72 md:max-h-[70vh] md:overflow-y-auto md:rounded-md md:border md:bg-white md:shadow-lg"
                        : ""
                    }
                  >
                    <Level nodes={node.children} depth={depth + 1} pathname={pathname} />
                    {depth > 0 && (
                      <Link
                        href={hrefOf(node)}
                        style={{ paddingLeft: `${32 + depth * 16}px` }}
                        className="block py-3 text-sm underline"
                      >
                        Tout voir
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              <Link
                href={hrefOf(node)}
                style={indent}
                className={`${row} ${pathname === hrefOf(node) ? "text-rose-500 font-medium" : ""}`}
              >
                {label}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
};

const Menu = ({ pathname }) => {
  const [show, setShow] = useState(false);

  return (
    <nav aria-label="Catégories" className="mt-6 w-full bg-white">
      <button
        type="button"
        aria-expanded={show}
        onClick={() => setShow(!show)}
        className="flex w-full items-center justify-between rounded-full border px-4 py-2 text-sm md:hidden"
      >
        Catégories
        <span aria-hidden="true">{show ? "✕" : "☰"}</span>
      </button>

      <div
        className={`${show ? "block" : "hidden"} mt-2 max-h-[60vh] overflow-y-auto md:mt-0 md:flex md:flex-wrap md:items-center md:gap-2 md:max-h-none md:overflow-visible`}
      >
        <Link href="/all-products" className="block px-4 py-3">
          Tout
        </Link>
        <Level nodes={CATEGORY_TREE} depth={0} pathname={pathname} />
      </div>
    </nav>
  );
};

// key={pathname}: menu kaytsed mli katbeddel page
const CategoriesNav = () => {
  const pathname = usePathname();
  return <Menu key={pathname} pathname={pathname} />;
};

export default CategoriesNav;