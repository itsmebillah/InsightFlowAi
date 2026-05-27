import Sidebar from "@/components/layout/sidebar";

import Navbar from "@/components/layout/navbar";

import FileUpload from "@/components/file-upload";

export default function Home() {

  return (

    <main className="flex">

      <Sidebar />

      <div className="flex-1 min-h-screen bg-zinc-100">

        <Navbar />

        <div className="p-8">

          <FileUpload />

        </div>

      </div>

    </main>
  );
}