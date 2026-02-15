import { render, screen } from "@testing-library/react";
import { Markdown } from "./Markdown";

describe("Markdown", () => {
  it("renders plain text", () => {
    render(<Markdown>Hello world</Markdown>);
    expect(screen.getByText("Hello world")).toBeInTheDocument();
  });

  it("passes through content (react-markdown is mocked in tests)", () => {
    render(<Markdown>**bold** and `code`</Markdown>);
    expect(screen.getByText("**bold** and `code`")).toBeInTheDocument();
  });
});

