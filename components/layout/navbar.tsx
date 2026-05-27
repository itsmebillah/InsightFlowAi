"use client";
import {
  useTheme
} from "next-themes";
import {
  Bell,
  Search,
  Moon,
} from "lucide-react";


export default function Navbar() {

  return (

    <div
      className="
        h-[80px]
        border-b
        flex items-center
        justify-between
        px-8
        bg-white
      "
    >

      <div
        className="
          flex items-center
          gap-4
        "
      >

        <div
          className="
            flex items-center
            border rounded-2xl
            px-4 py-2
            w-[320px]
          "
        >

          <Search
            size={18}
            className="text-zinc-400"
          />

          <input
            type="text"
            placeholder="Search..."
            className="
              ml-3
              outline-none
              w-full
            "
          />

        </div>

      </div>

      <div
        className="
          flex items-center gap-4
        "
      >

        <button
          className="
            w-11 h-11
            rounded-full
            border
            flex items-center
            justify-center
          "
        >

          <Moon size={18} />

        </button>

        <button
          className="
            w-11 h-11
            rounded-full
            border
            flex items-center
            justify-center
          "
        >

          <Bell size={18} />

        </button>

        <div
          className="
            w-11 h-11
            rounded-full
            bg-black
          "
        />

      </div>

    </div>
  );
}