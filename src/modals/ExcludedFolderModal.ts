import { type App, normalizePath } from "obsidian";
import { FormModal } from "../reusable/form-modal";
import { FolderSuggest } from "../suggesters/FolderSuggester";

interface ExcludedFolderModalOptions {
  initialFolder: string;
  onSave: (folder: string) => Promise<void>;
}

export class ExcludedFolderModal extends FormModal<{ folder: string }> {
  constructor(app: App, options: ExcludedFolderModalOptions) {
    const original = normalizeFolder(options.initialFolder);
    let input: HTMLInputElement;
    super(app, {
      title: original ? "编辑排除文件夹" : "添加排除文件夹",
      size: "small",
      initialValue: { folder: original },
      submitText: original ? "保存" : "添加",
      render(form, draft) {
        let suggest: FolderSuggest;
        form.row("文件夹", "选择或输入不自动更新时间戳的文件夹").text(text => {
          text.setPlaceholder("例如 Documents/数学").setValue(draft.folder);
          input = text.inputEl;
          suggest = new FolderSuggest(app, input);
        });
        // Do not open the suggestion list until the user enters the field.
        const frame = input.win.requestAnimationFrame(() => {
          if (input.ownerDocument.activeElement === input) input.blur();
        });
        return () => {
          input.win.cancelAnimationFrame(frame);
          suggest.close();
        };
      },
      validate(draft) {
        draft.folder = normalizeFolder(input.value);
        return draft.folder ? null : "请选择或输入文件夹";
      },
      onSubmit: async ({ folder }) => {
        if (folder !== original) await options.onSave(folder);
      },
    });
  }
}

function normalizeFolder(folder: string): string {
  const trimmedFolder = folder.trim();
  if (!trimmedFolder) {
    return '';
  }
  return trimmedFolder === '/' ? '/' : normalizePath(trimmedFolder);
}
