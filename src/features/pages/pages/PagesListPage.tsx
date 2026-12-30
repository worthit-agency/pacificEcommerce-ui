import { useState } from "react";
import { FileText, Loader2, Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/shared/components/EmptyState";
import { usePages } from "../hooks/usePages";

export default function PagesListPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = usePages(page);

  if (isLoading) {
    return <Loader2 className="loader-default mt-20" />;
  }

  return (
    <div className="page-container">
      <div>
        <h1 className="page-title">Pages</h1>
        <p className="page-description">Edit the content of the website pages</p>
      </div>

      {error && <p className="font-medium text-red-600">The pages could not be loaded.</p>}

      {data && data.pages.length === 0 && (
        <EmptyState icon={FileText} title="No pages available" description="Pages appear here after they are imported." />
      )}

      {data && data.pages.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Address</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last change</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {data.pages.map((item) => (
                <tr key={item.id} className="border-t border-gray-200">
                  <td className="px-4 py-3 font-medium">{item.title}</td>
                  <td className="px-4 py-3">/{item.slug}</td>
                  <td className="px-4 py-3">{item.status === "published" ? "Published" : "Draft"}</td>
                  <td className="px-4 py-3">{new Date(item.updated_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/app/content/pages/${item.id}`} className="inline-flex items-center gap-1 text-[#1E3291] hover:underline">
                      <Pencil className="h-4 w-4" /> Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.last_page > 1 && (
        <div className="flex items-center gap-3">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm">{page} / {data.last_page}</span>
          <Button variant="outline" disabled={page === data.last_page} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
