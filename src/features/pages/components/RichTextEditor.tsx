import { useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, Link as LinkIcon, List, ListOrdered, Unlink } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface RichTextEditorProps {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (html: string) => void;
}

export function RichTextEditor({ label, value, disabled = false, onChange }: RichTextEditorProps) {
  const [linkUrl, setLinkUrl] = useState<string | null>(null);

  const editor = useEditor({
    // Only the formats that the backend accepts
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        horizontalRule: false,
        link: { openOnClick: false, HTMLAttributes: { target: null, rel: null } },
      }),
    ],
    content: value,
    editable: !disabled,
    editorProps: { attributes: { class: "page-html min-h-24 p-3 focus:outline-none", "aria-label": label } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      bulletList: editor.isActive("bulletList"),
      orderedList: editor.isActive("orderedList"),
      link: editor.isActive("link"),
    }),
  });

  const applyLink = () => {
    if (linkUrl?.trim()) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: linkUrl.trim() }).run();
    }
    setLinkUrl(null);
  };

  const tools = [
    { name: "Bold", icon: Bold, isActive: active.bold, run: () => editor.chain().focus().toggleBold().run() },
    { name: "Italic", icon: Italic, isActive: active.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { name: "Bullet list", icon: List, isActive: active.bulletList, run: () => editor.chain().focus().toggleBulletList().run() },
    { name: "Numbered list", icon: ListOrdered, isActive: active.orderedList, run: () => editor.chain().focus().toggleOrderedList().run() },
    { name: "Link", icon: LinkIcon, isActive: active.link, run: () => setLinkUrl(editor.getAttributes("link").href ?? "") },
  ];

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium">{label}</span>
      <div className="rounded-md border border-gray-300 bg-white text-gray-900">
      {!disabled && (
        <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 p-1">
          {tools.map(({ name, icon: Icon, isActive, run }) => (
            <button
              key={name}
              type="button"
              title={name}
              aria-label={name}
              aria-pressed={isActive}
              onClick={run}
              className={cn("rounded p-2 hover:bg-gray-100", isActive && "bg-sky-100 text-[#1E3291]")}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
          {active.link && (
            <button
              type="button"
              title="Remove link"
              aria-label="Remove link"
              onClick={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()}
              className="rounded p-2 hover:bg-gray-100"
            >
              <Unlink className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {linkUrl !== null && (
        <div className="flex gap-2 border-b border-gray-200 p-2">
          <Input
            autoFocus
            aria-label="Link address"
            placeholder="https://"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
            }}
          />
          <Button type="button" onClick={applyLink}>Apply</Button>
          <Button type="button" variant="outline" onClick={() => setLinkUrl(null)}>Cancel</Button>
        </div>
      )}

      <EditorContent editor={editor} />
      </div>
    </div>
  );
}
