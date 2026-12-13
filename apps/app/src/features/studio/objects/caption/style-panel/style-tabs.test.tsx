import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";
import { Tabs, TabsList, TabsTrigger } from "@perpix/ui/components/tabs";

describe("style tabs semantics", () => {
  it("renders a named tablist whose first tab is selected", () => {
    const html = renderToStaticMarkup(
      <Tabs defaultValue="a">
        <TabsList aria-label="sections">
          <TabsTrigger value="a">One</TabsTrigger>
          <TabsTrigger value="b">Two</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-label="sections"');
    expect(html).toMatch(
      /role="tab"[^>]*aria-selected="true"[^>]*>(?:<[^>]*>)*One/,
    );
  });
});
