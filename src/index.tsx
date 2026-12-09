import loadable from "@loadable/component";
import type {} from "./augmentations";

import {
  defineEditorElement as defineElement,
  defineEditorExtension as defineExtension,
  type EditorDragPreviewData,
  type EditorElementRenderProps as ElementRenderProps,
} from "@tau/plugins";
import { t } from "./i18n";

import type { CustomBlockElement } from "./types";

import blockPanelItems from "./block-panel-items";
import { customBlockForParagraph } from "./behaviors";

// loadable 组件走 Suspense，加载期间内核渲染保留结构的空壳
const CustomBlock = loadable(() => import("./components/CustomBlock"));

const customBlockExtension = defineExtension({
  id: "tau.custom-block",
  styleSources: [{ type: "custom-block", field: "content", language: "tsx" }],
  htmlSerializers: [
    {
      type: "custom-block",
      toHtml: element =>
        `<div class="plugin-source-block"><pre><code>${String(element.content ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]!)}</code></pre></div>`,
    },
  ],
  elements: [
    defineElement<CustomBlockElement>({
      type: "custom-block",
      dataVersion: 1,
      collaboration: { textFields: ["content"] },
      kind: "block",
      drag: {
        self: true,
        children: true,
        preview: (element): EditorDragPreviewData => {
          const label = t("block.title");
          return element.content.trim()
            ? { label, text: element.content, variant: "code", icon: "code" }
            : { label, icon: "code" };
        },
      },
      isVoid: true,
      isEmpty: element => element.content === "",
      render: ({ attributes, element, children }: ElementRenderProps<CustomBlockElement>) => (
        <CustomBlock element={element} attributes={attributes}>
          {children}
        </CustomBlock>
      ),
    }),
  ],
  blockPanel: blockPanelItems,
  behaviorsFor: {
    paragraph: customBlockForParagraph,
  },
});

export default customBlockExtension;
export { customBlockExtension };
export type { CustomBlockElement } from "./types";
export { insertCustomBlock } from "./insert";
