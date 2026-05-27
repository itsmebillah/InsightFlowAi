"use client";

import {
  LayoutDashboard,
  BarChart3,
  Users,
  Globe,
  Package,
  Settings,
} from "lucide-react";

const menuItems = [
  {
    title: "Overview",
    icon: LayoutDashboard,
  },
  {
    title: "Analytics",
    icon: BarChart3,
  },
  {
    title: "Customers",
    icon: Users,
  },
  {
    title: "Regions",
    icon: Globe,
  },
  {
    title: "Products",
    icon: Package,
  },
  {
    title: "Settings",
    icon: Settings,
  },
];

export default function Sidebar() {

  return (

    <aside
      className="
        w-[260px]
        min-h-screen
        border-r
        bg-zinc-950
        text-white
        p-6
      "
    >

      <div className="mb-10">

        <h1 className="text-3xl font-bold">
          InsightFlow
        </h1>

        <p className="text-zinc-400 mt-2">
          AI Analytics Platform
        </p>

      </div>

      <div className="space-y-2">

        {menuItems.map(
          (item) => {

            const Icon =
              item.icon;

            return (

              <button
                key={item.title}
                className="
                  w-full
                  flex items-center gap-3
                  px-4 py-3
                  rounded-2xl
                  hover:bg-zinc-900
                  transition
                "
              >

                <Icon size={20} />

                <span>
                  {item.title}
                </span>

              </button>
            );
          }
        )}

      </div>

    </aside>
  );
}