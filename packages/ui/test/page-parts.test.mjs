import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, test } from "vite-plus/test";
import { OtpField } from "../src/components/otp-field.tsx";
import { PageHeader } from "../src/components/page-header.tsx";

const render = (...args) => renderToStaticMarkup(h(...args));

describe("PageHeader", () => {
  test("has one h1 and leaves out what it is not given", () => {
    const html = render(PageHeader, { title: "Gallery" });
    assert.equal(html.match(/<h1/g).length, 1);
    assert.doesNotMatch(html, /page-header-actions|icon-well/);
  });

  test("shows its icon in the hue of the area, and its actions", () => {
    const html = render(PageHeader, {
      title: "Gallery",
      icon: h("i"),
      hue: "amber",
      actions: h("button", { type: "button" }, "New"),
    });
    assert.match(html, /data-hue="amber"/);
    assert.match(html, /data-slot="page-header-actions"/);
  });
});

describe("OtpField", () => {
  test("takes the digits of a Persian or Arabic keyboard", () => {
    const html = render(OtpField, { length: 4, defaultValue: "۰۱٢x3" });
    const digits = [...html.matchAll(/<input[^>]*otp-field-slot[^>]*>/g)].map(
      ([input]) => input.match(/value="(.*?)"/)[1],
    );
    assert.deepEqual(digits, ["0", "1", "2", "3"]);
  });

  test("is one left-to-right box for each digit, each with a name", () => {
    const html = render(OtpField, {
      length: 6,
      slotLabel: (position) => `digit ${position}`,
    });
    assert.equal(html.match(/data-slot="otp-field-slot"/g).length, 6);
    assert.match(html, /dir="ltr"/);
    assert.match(html, /aria-label="digit 6"/);
    assert.doesNotMatch(html, /aria-label="digit 1"/);
  });
});
